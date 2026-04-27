async function testSearch() {
    const products = [
        { id: 1, name: "Reloj Minimalista", category: "Accesorios", description: "Un reloj elegante" },
        { id: 2, name: "Zapatos Deportivos", category: "Ropa", description: "Zapatillas para correr" },
        { id: "3", name: "Bolso de Cuero", category: "Accesorios", description: "Bolso premium" } // Test string ID
    ];

    const query = "algo para llevar cosas"; // Should match Bolso (ID "3")

    try {
        const response = await fetch('http://localhost:3000/api/ai/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, products })
        });

        const data = await response.json();
        console.log("Search Result:", JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Test Error:", error);
    }
}

testSearch();
