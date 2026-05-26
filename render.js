function renderBalance() {
    document.getElementById("balance").innerHTML = totalBalance
}

function renderRulete() {
    rotateRulete()
    document.getElementById("rulete").innerHTML = ruleteRoll
}

function rotateRulete() {
    document.getElementById("rulete-img").style.transform = "rotate(" + ((360 / 37) * (37 - ruleteRoll)) + "deg)";
}