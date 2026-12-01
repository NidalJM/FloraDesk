export async function loadPlants(list) {
    try {
        const response = await fetch("./data/plants.json");
        if (!response.ok) {
            throw new Error("Impossible de charger plants.json");
        }
        const data = await response.json();
        return data.plants;
    } catch (error) {
        console.error("Errreur lors du chargement des plantes: ", error);

    }
}