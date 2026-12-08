import { loadPlants, fetchWeatherByCity } from './api.js'
let currentPage = 1;
let itemsPerPage = 8;
let totalPages = 1;
let filtered = [];
let editingPlantId = null;
document.addEventListener('DOMContentLoaded', () => {

    const weatherForm = document.getElementById('weatherForm');
    const cityInput = document.getElementById('cityInput');
    const weatherLoader = document.getElementById('weatherLoader');
    const weatherError = document.getElementById('weatherError');
    const weatherContent = document.getElementById('weatherContent');
    const weatherTemp = document.getElementById('weatherTemp');
    const weatherDetails = document.getElementById('weatherDetails');
    const weatherAdvice = document.getElementById('weatherAdvice');

    const addPlantBtn = document.getElementById('addPlant')
    const formModal = document.getElementById('plantModal')
    const modifyModal = document.getElementById('modifyModal')
    const modifyPlantForm = document.getElementById('modifyPlantForm')
    const plantForm = document.getElementById('plantForm');

    const nextBtn = document.getElementById('btn-next');
    const prevBtn = document.getElementById('btn-prev');

    function getGardeningAdvice({ temp, wind, precipitation, rainProb }) {
        if (temp <= 2) {
            return { text: 'Risque de gel: proteger les plantes fragiles.', urgent: true }
        }
        if (temp >= 35) {
            return { text: "Forte chaleur: surveiller l'hydratation", urgent: true };
        }
        if (wind >= 40) {
            return { text: 'Vent fort: tuteurer les jeunes plants.', urgent: true };
        }
        if (rainProb >= 60 || precipitation > 0) {
            return { text: "risque de pluie: reduire l'arrosage exterieur.", urgent: false }
        }
        return { text: 'Conditions normales: arrosage habituel.', urgent: false }
    }

    async function updateWeather(city) {
        const cityValue = city.trim();
        if (!cityValue) return;

        weatherLoader.classList.remove('hidden');
        weatherError.classList.add('hidden');
        weatherContent.classList.add('hidden');

        try {
            const data = await fetchWeatherByCity(cityValue);
            const advice = getGardeningAdvice(data);

            weatherTemp.textContent = `${Math.round(data.temp)} °C`;
            weatherDetails.textContent = `Vent: ${data.wind} km/h | Pluie: ${data.rainProb}%`
            weatherAdvice.textContent = advice.text;
            weatherAdvice.title = advice.text;
            weatherAdvice.className = `mt-1.5 text-xs font-medium truncate ${advice.urgent ? 'text-amber-600' : 'text-emerald-700'}`;

            weatherContent.classList.remove('hidden');
        } catch (error) {
            weatherError.textContent = error.message === 'Failed to fetch' ? 'Erreur reseau' : error.message;
            weatherError.classList.remove('hidden');
        } finally {
            weatherLoader.classList.add('hidden')
        }
    }

    weatherForm.addEventListener('submit', (e) => {
        e.preventDefault();
        updateWeather(cityInput.value);
    });

    updateWeather(cityInput.value);

    function openModal() {
        formModal.classList.remove('hidden');
        formModal.classList.add('flex');
        document.body.classList.add('overflow-hidden')
    }
    function closeModal() {
        formModal.classList.remove('flex');
        formModal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden')
        plantForm.reset();
        clearFormErrors('')
    }
    function openModifyModal() {
        modifyModal.classList.remove('hidden');
        modifyModal.classList.add('flex');
        document.body.classList.add('overflow-hidden')
    }
    function closeModifyModal() {
        modifyModal.classList.remove('flex');
        modifyModal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden')
        modifyPlantForm.reset();
        clearFormErrors('modify');
        editingPlantId = null;
    }

    document.addEventListener('click', function (event) {
        if (event.target.closest("#addPlant")) openModal();
        const editBtn = event.target.closest('[data-edit]');
        if (editBtn) startEditPlant(editBtn.dataset.edit);
        const deleteBtn = event.target.closest('[data-delete]');
        if (deleteBtn) deletePlant(deleteBtn.dataset.delete)
        if (event.target.closest("#closeModal") || event.target.closest("#cancelBtn")) closeModal();
        if (event.target.closest("#closeModifyModal") || event.target.closest("#cancelModifyBtn")) closeModifyModal();
        if (event.target === formModal) closeModal()
        if (event.target === modifyModal) closeModifyModal()
    })


    let plantsList = []
    const kpiTotalSpecies = document.getElementById('kpiTotalSpecies');
    const kpiTotalStock = document.getElementById('kpiTotalStock');
    const kpiTotalValue = document.getElementById('kpiTotalValue');

    const storageKey = 'floradesk_plants';

    function savePlantsToStorage() {
        localStorage.setItem(storageKey, JSON.stringify(plantsList))
    }

    async function init() {
        const savedPlants = localStorage.getItem(storageKey);
        if (savedPlants !== null) {
            try{
                plantsList = JSON.parse(savedPlants)
             } catch (error) {
                plantsList = await loadPlants();
                savePlantsToStorage();
             }
        } else {
            plantsList = await loadPlants();
            savePlantsToStorage();
        }
        filtered = plantsList
        renderPlants(filtered)
        renderKpi()
    }

    function renderKpi() {
        kpiTotalSpecies.textContent = plantsList.length;
        kpiTotalStock.textContent = plantsList.reduce(function (acc, plant) {
            return acc + Number(plant.quantity)
        }, 0);
        const TotalValue = plantsList.reduce(function (acc, plant) {
            return acc + Number(plant.price) * Number(plant.quantity)
        }, 0);
        kpiTotalValue.textContent = TotalValue.toFixed(2) + " Dh"
    }

    const plantsGrid = document.getElementById('plantsGrid');
    const emptyState = document.getElementById('emptyState');
    const pageCounter = document.getElementById('page-info');
    function renderPlants(plants) {

        plantsGrid.innerHTML = '';

        if (plants.length === 0) {
            emptyState.classList.remove('hidden');
            totalPages = 1;
            currentPage = 1;
            pageCounter.textContent = 'Page 0 Sur 0';
            prevBtn.disabled = true;
            nextBtn.disabled = true;
            return;
        }
        emptyState.classList.add('hidden');

        totalPages = Math.ceil(plants.length / itemsPerPage) || 1;
        const start = (currentPage - 1) * itemsPerPage;
        const pageItems = plants.slice(start, start + itemsPerPage)
        pageCounter.textContent = "Page " + currentPage + " Sur " + totalPages;
        for (let i = 0; i < pageItems.length; i++) {
            const plant = pageItems[i];
            const isCritical = plant.quantity <= 5;

            const card = document.createElement('article');
            card.className = 'bg-white border border-stone-200 rounded-md overflow-hidden shadow-xs flex flex-col justify-between';
            card.innerHTML = `
            <div>
                <div class='relative h-48 bg-stone-100 w-full overflow-hidden'>
                    <img src='${plant.image}' alt='${plant.name}' class='w-full h-full object-cover'>
                    <span class='absolute top-3 left-3 px-2.5 rounded-full text-xs font-medium bg-white/90 text-stone-700'>${plant.category}</span>
                    ${isCritical ? `<span class='absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-600 text-white'>Stock critique</span>` : ""}
                </div>
                <div class='p-4'>
                    <h3 class='text-lg font-serif font-bold text-stone-800 truncate'>${plant.name}</h3>
                    <p class='text-xs text-stone-500 truncate'>${plant.scientificName}</p>

                    <div class='mt-3 flex flex-wrap gap-2 text-xs text-stone-600 justify-between'>
                        <span class='px-2 py-1 rounded-md bg-stone-100'> ☀️${plant.exposition}</span>
                        <span class='px-2 py-1 rounded-md bg-stone-100'> 💧${plant.watering}</span>
                    </div>
                </div>
            </div>
            <div class= 'px-3 pb-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2'>
                <div class='shrink-0'>
                    <p class='text-base font-bold text-emerald-800 whitespace-nowrap'>${plant.price} Dh </p>
                    <p class='text-xs whitespace-nowrap ${isCritical ? 'text-red-600 font-semibold' : 'text-stone-500'}'>
                    Stock: ${plant.quantity} unites
                    </p>
                </div>
                <div class='flex items-center gap-1.5'>
                    <button type='button'  data-edit='${plant.id}' class='px-2 py-1.5 text-xs font-medium rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer'>Modifier</button>
                    <button type='button'  data-delete='${plant.id}' class='px-2 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer'>Supprimer</button>
                </div>
            </div>
            `;
            plantsGrid.appendChild(card)
        }
    }
    init()

    nextBtn.addEventListener('click', (e) => {
        if (currentPage !== totalPages) {
            currentPage += 1;
            prevBtn.disabled = false;
            // init()
        }

        if (currentPage === totalPages) {
            nextBtn.disabled = true;
        }
        renderPlants(filtered)
    })
    prevBtn.addEventListener('click', () => {
        if (currentPage !== 1) {
            currentPage -= 1;
            nextBtn.disabled = false;
            // init();
        }
        // if (currentPage !== totalPages) {
        //     currentPage += 1;
        //     prevBtn.disabled = false;
        //     init()
        // }
        renderPlants(filtered)
    })
    if (currentPage === 1) {
        prevBtn.disabled = true;
    }

    const searchInput = document.getElementById('searchInput');
    const filterInput = document.getElementById('filter');
    const sortInput = document.getElementById('sort')
    function handlePlants(e) {
        const search = searchInput.value.toLowerCase().trim();
        const filter = filterInput.value;
        const sortBy = sortInput.value;
        filtered = plantsList.filter((plant) => {
            const matchPlant = plant.name.toLowerCase().includes(search) || plant.scientificName.toLowerCase().includes(search);

            const matchFilter = filter === '1' || plant.category === filter;

            return matchPlant && matchFilter
        });

        if (sortBy === 'name-asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'name-desc') {
            filtered.sort((a, b) => b.name.localeCompare(a.name));
        } else if (sortBy === 'price-asc') {
            filtered.sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sortBy === 'price-desc') {
            filtered.sort((a, b) => Number(b.price) - Number(a.price));
        } else if (sortBy === 'stock-asc') {
            filtered.sort((a, b) => Number(a.quantity) - Number(b.quantity));
        } else if (sortBy === 'stock-desc') {
            filtered.sort((a, b) => Number(b.quantity) - Number(a.quantity))
        }
        // init()
        currentPage = 1;
        renderPlants(filtered);
        prevBtn.disabled = true;
        nextBtn.disabled = totalPages <= 1;
    }

    searchInput.addEventListener('input', handlePlants)
    filterInput.addEventListener('change', handlePlants)
    sortInput.addEventListener('change', handlePlants)

    const DEFAULT_PLANT_IMAGE = 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=600&q=80'
    const REGEX = {
        name: /^[a-zA-ZÀ-ÿ0-9\s'-]{2,60}$/,
        scientific: /^[a-zA-ZÀ-ÿ\s.-]{2,80}$/,
        quantity: /^(0|[1-9]\d*)$/,
        price: /^(?:[1-9]\d*|0?\.\d*[1-9]\d*|[1-9]\d*\.\d+)$/,
        url: /^https?:\/\/.+\..+/i
    };

    function setFieldError(inputEl, errorEl, message) {
        if (message) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
            inputEl.setAttribute('aria-invalid', 'true');
            inputEl.classList.add('border-red-500');
            inputEl.classList.remove('border-gray-400');
            return false;
        }
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
        inputEl.removeAttribute('aria-invalid');
        inputEl.classList.remove('border-red-500');
        inputEl.classList.add('border-gray-400');
        return true;
    }

    function getFormField(prefix) {
        const cap = (str) => prefix ? `${prefix}${str[0].toUpperCase()}${str.slice(1)}` : str;
        return {
            name: document.getElementById(cap('plant')),
            scientific: document.getElementById(cap('plantScientifique')),
            category: document.getElementById(cap('plantCategorie')),
            exposition: document.getElementById(cap('exposition')),
            watering: document.getElementById(cap('arrosage')),
            quantity: document.getElementById(cap('quantite')),
            price: document.getElementById(cap('price')),
            image: document.getElementById(cap('imgUrl')),
            errors: {
                name: document.getElementById(`err-${cap('plant')}`),
                scientific: document.getElementById(`err-${cap('plantScientifique')}`),
                quantity: document.getElementById(`err-${cap('quantite')}`),
                price: document.getElementById(`err-${cap('price')}`),
                image: document.getElementById(`err-${cap('imgUrl')}`)
            }
        };
    }

    function validatePlantForm(prefix) {
        const f = getFormField(prefix);
        const nameVal = f.name.value.trim();
        const sciVal = f.scientific.value.trim();
        const qtyVal = f.quantity.value.trim();
        const priceVal = f.price.value.trim();
        const imgVal = f.image.value.trim();

        const isNameValid = setFieldError(
            f.name,
            f.errors.name,
            REGEX.name.test(nameVal) ? '' : 'Nom invalide (2 à 60 caractères alphanumériques).'
        );
        const isSciValid = setFieldError(
            f.scientific,
            f.errors.scientific,
            REGEX.scientific.test(sciVal) ? '' : 'Nom scientifique invalide (2 à 80 lettres).'
        );
        const isQtyValid = setFieldError(
            f.quantity,
            f.errors.quantity,
            REGEX.quantity.test(qtyVal) ? '' : 'La quantité doit être un entier positif ou nul (ex: 0, 8).'
        );
        const isPriceValid = setFieldError(
            f.price,
            f.errors.price,
            REGEX.price.test(priceVal) ? '' : 'Le prix doit être strictement supérieur à 0 (ex: 15 ou 15.5).'
        );
        const isImgValid = setFieldError(
            f.image,
            f.errors.image,
            imgVal === '' || REGEX.url.test(imgVal) ? '' : 'URL invalide (doit commencer par http:// ou https://).'
        );

        return isNameValid && isSciValid && isQtyValid && isPriceValid && isImgValid;
    }

    function clearFormErrors(prefix) {
        const f = getFormField(prefix);
        setFieldError(f.name, f.errors.name, '');
        setFieldError(f.scientific, f.errors.scientific, '');
        setFieldError(f.quantity, f.errors.quantity, '');
        setFieldError(f.price, f.errors.price, '');
        setFieldError(f.image, f.errors.image, '');
    }

    plantForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validatePlantForm('')) return;

        const f = getFormField('');
        const newPlant = {
            id: crypto.randomUUID ? crypto.randomUUID() : `plt-${Date.now()}`,
            name: f.name.value.trim(),
            scientificName: f.scientific.value.trim(),
            category: f.category.value,
            exposition: f.exposition.value,
            watering: f.watering.value,
            quantity: Number(f.quantity.value.trim()),
            price: Number(f.price.value.trim()),
            image: f.image.value.trim() || DEFAULT_PLANT_IMAGE
        }

        plantsList.unshift(newPlant);
        savePlantsToStorage()
        closeModal();
        handlePlants();
        renderKpi()
    });

    function startEditPlant(plantId) {
        const plant = plantsList.find((p) => String(p.id) === String(plantId));
        if (!plant) return;

        editingPlantId = plant.id;
        clearFormErrors('modify');

        const f = getFormField('modify');
        f.name.value = plant.name;
        f.scientific.value = plant.scientificName;
        f.category.value = plant.category;
        f.exposition.value = plant.exposition;
        f.watering.value = plant.watering;
        f.quantity.value = plant.quantity;
        f.price.value = plant.price;
        f.image.value = plant.image;

        openModifyModal();
    }

    modifyPlantForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!editingPlantId || !validatePlantForm('modify')) return;

        const f = getFormField('modify');
        plantsList = plantsList.map((plant) => {
            if (String(plant.id) !== String(editingPlantId)) return plant;
            return {
                ...plant,
                name: f.name.value.trim(),
                scientificName: f.scientific.value.trim(),
                category: f.category.value,
                exposition: f.exposition.value,
                watering: f.watering.value,
                quantity: Number(f.quantity.value.trim()),
                price: Number(f.price.value.trim()),
                image: f.image.value.trim() || DEFAULT_PLANT_IMAGE
            };
        });

        editingPlantId = null;
        savePlantsToStorage()
        closeModifyModal();
        handlePlants();
        renderKpi();
    });

    function deletePlant(plantId) {
        const plant = plantsList.find((p) => String(p.id) === String(plantId));
        if (!plant) return;

        if (!window.confirm(`Voulez-vous vraiment supprimer "${plant.name}" ?`)) return;

        plantsList = plantsList.filter((p) => String(p.id) !== String(plantId));
        savePlantsToStorage()
        handlePlants();
        renderKpi();
    }

})