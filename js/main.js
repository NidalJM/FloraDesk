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
        if (event.target.closest("#addPlant"))  openModal();
        if (event.target.closest("#closeModal")) closeModal();
        if (event.target === formModal) closeModal()
    })

})