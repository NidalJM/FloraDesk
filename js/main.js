import { loadPlants } from './api.js'

document.addEventListener('DOMContentLoaded', () => {

    const addPlantBtn = document.getElementById('addPlant')
    const formModal = document.getElementById('plantModal')

    function openModal() {
        formModal.classList.remove('hidden');
        formModal.classList.add('flex');
    }
    function closeModal() {
        formModal.classList.remove('flex');
        formModal.classList.add('hidden');
        formModal.reset();
    }

    document.addEventListener('click', function (event) {
        if (event.target.closest("#addPlant")) openModal();
        if (event.target.closest("#closeModal") || event.target.closest("cancelBtn")) closeModal();
        if (event.target === formModal) closeModal()
    })


    let plantsList = []
    async function init() {
        plantsList = await loadPlants();
        renderPlants(plantsList)
        console.log(plantsList);
    }


    const plantsGrid = document.getElementById('plantsGrid');
    const emptyState = document.getElementById('emptyState');
    function renderPlants(plants) {
        plantsGrid.innerHTML = '';

        if (plants.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        for (let i = 0; i < plants.length; i++) {
            const plant = plants[i];
            const isCritical = plant.quantity <=5;

            const card = document.createElement('article');
            card.className = 'bg-white border border-stone-200 rounded-md overflow-hidden shadow-xs flex flex-col justify-between';
            card.innerHTML = `
            <div>
                <div class='relative h-48 bg-stone-100'>
                    <img src='${plant.image}' alt='${plant.name}' class='w-full h-full object-cover'>
                    <span class='absolute top-3 left-3 px-2.5 rounded-full text-xs font-medium bg-white/90 text-stone-700'>${plant.category}</span>
                    ${isCritical ? `<span class='absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-600 text-white'>Stock critique</span>`: ""}
                </div>
                <div class='p-4'>
                    <h3 class='text-lg font-serif font-bold text-stone-800'>${plant.name}</h3>
                    <p class='text-xs text-stone-500'>${plant.scientificName}</p>

                    <div class='mt-3 flex flex-wrap gap-2 text-xs text-stone-600 justify-between'>
                        <span class='px-2 py-1 rounded-md bg-stone-100'> ☀️${plant.exposition}</span>
                        <span class='px-2 py-1 rounded-md bg-stone-100'> 💧${plant.watering}</span>
                    </div>
                </div>
            </div>
            `;
            plantsGrid.appendChild(card)
        }
    }
    init()
})