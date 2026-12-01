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
            <div class= 'px-4 pb-4 pt-3 border-t border-stone-100 felx items-center justify-betwen'>
                <div>
                    <p class='text-lg font-bold text-emerald-800'>${plant.price} Dh </p>
                    <p class='text-xs ${isCritical ? 'text-red-600 font-semibold' : 'text-ston-500'}'>
                    Stock: ${plant.quantity} unites
                    </p>
                </div>
                <div class='flex items-center gap-2 pt-1.5 justify-between'>
                    <button type='button' data-edit='${plant.id}' class='px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 text-sonte-700 hover:bg-stone-100 cursor-pointer'>Modifier</button>
                    <button type='button' data-delete=''${plant.id} class='px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer'>Supprimer</button>
                </div>
            </div>
            `;
            plantsGrid.appendChild(card)
        }
    }
    init()
})