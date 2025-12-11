// Formule Standing
function calcStandingRs(P, T, API, yg) {
    return yg * Math.pow(P / 18, 1.2048) * Math.pow(10, 0.0125 * API - 0.00091 * T);
}

// Graphique global
let chart = null;

function tracerGraphique(P_points, Rs_points) {
    let ctx = document.getElementById("grapheRs").getContext("2d");


    if (chart !== null) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: P_points,
            datasets: [{
                label: "Rs (scf/STB)",
                data: Rs_points,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function calculerRs() {
    // 1) Lire les valeurs
    let P = parseFloat(document.getElementById("P").value);
    let T = parseFloat(document.getElementById("T").value);
    let API = parseFloat(document.getElementById("API").value);
    let yg = parseFloat(document.getElementById("yg").value);

    // 2) Calcul Standing
    let Rs = calcStandingRs(P, T, API, yg);
    document.getElementById("resultat").innerHTML =
        "Rs = " + Rs.toFixed(2) + " scf/STB";

    // 3) Générer les points du graphe
    let P_points = [];
    let Rs_points = [];

    for (let P2 = 100; P2 <= 3000; P2 += 100) {
        let Rs_value = calcStandingRs(P2, T, API, yg);
        Rs_points.push(Rs_value);
        P_points.push(P2);
    }

    // 4) Tracer le graphe
    tracerGraphique(P_points, Rs_points);
}
