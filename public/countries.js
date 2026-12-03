const API_BASE_URL = 'https://countries.dev';

const regionSelect = document.getElementById('region-select');
const countrySelect = document.getElementById('country-select');
const statusMessage = document.getElementById('status');
const detailsSection = document.getElementById('country-details');
const countryFlag = document.getElementById('country-flag');
const countryTitle = document.getElementById('country-title');
const countryData = document.getElementById('country-data');

let countries = [];
let activeRequest;

regionSelect.addEventListener('change', () => {
    loadCountries(regionSelect.value);
});

countrySelect.addEventListener('change', () => {
    const selectedCountry = countries.find(
        (country) => getCountryId(country) === countrySelect.value
    );

    if (selectedCountry) {
        renderCountry(selectedCountry);
    } else {
        clearCountryDetails();
    }
});

async function loadCountries(region) {
    activeRequest?.abort();
    countries = [];
    countrySelect.replaceChildren(createOption('', 'Cargando países...'));
    countrySelect.disabled = true;
    clearCountryDetails();

    if (!region) {
        countrySelect.replaceChildren(createOption('', 'Primero selecciona una región'));
        setStatus('Selecciona una región para cargar sus países.');
        return;
    }

    const request = new AbortController();
    activeRequest = request;
    setStatus('Cargando países...');

    try {
        const response = await fetch(
            `${API_BASE_URL}/region/${encodeURIComponent(region)}`,
            { signal: request.signal }
        );

        if (!response.ok) {
            throw new Error(`No se pudieron cargar los países (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error('La API devolvió una respuesta con formato inesperado.');
        }

        if (activeRequest !== request) {
            return;
        }

        countries = data.sort((first, second) =>
            (first.name || '').localeCompare(second.name || '', 'es')
        );

        countrySelect.replaceChildren(
            createOption('', countries.length ? 'Selecciona un país' : 'No hay países disponibles')
        );

        countries.forEach((country) => {
            const id = getCountryId(country);
            if (id) {
                countrySelect.append(createOption(id, country.name || id));
            }
        });

        countrySelect.disabled = countries.length === 0;
        setStatus(
            countries.length
                ? `Se cargaron ${countries.length} países.`
                : 'No se encontraron países para esta región.'
        );
    } catch (error) {
        if (request.signal.aborted) {
            return;
        }

        countrySelect.replaceChildren(createOption('', 'No se pudieron cargar los países'));
        countrySelect.disabled = true;
        setStatus(error.message || 'Ocurrió un error al consultar la API.', 'error');
    }
}

function renderCountry(country) {
    countryTitle.textContent = country.name || 'País seleccionado';
    countryFlag.textContent = country.flag || '';
    countryData.replaceChildren();

    const languages = Array.isArray(country.languages) ? country.languages : [];
    const nativeName = country.nativeName || 'No disponible';
    const rows = languages.length ? languages : [{ name: 'No disponible' }];

    rows.forEach((language) => {
        const row = document.createElement('tr');
        const languageCell = document.createElement('td');
        const nativeNameCell = document.createElement('td');

        languageCell.textContent = language.name || 'No disponible';
        nativeNameCell.textContent = nativeName;
        row.append(languageCell, nativeNameCell);
        countryData.append(row);
    });

    detailsSection.hidden = false;
}

function clearCountryDetails() {
    detailsSection.hidden = true;
    countryFlag.textContent = '';
    countryTitle.textContent = '';
    countryData.replaceChildren();
}

function getCountryId(country) {
    return country.alpha3Code || country.alpha2Code || country.name || '';
}

function createOption(value, label) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    return option;
}

function setStatus(message, state = 'info') {
    statusMessage.textContent = message;
    statusMessage.dataset.state = state;
}
