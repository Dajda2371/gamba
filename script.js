let totalBalance = 1000
let ruleteRoll = null

function roll(bet, money) {
    console.log("Current balance is " + totalBalance)

    money = defineMoney(money)

    if (userHasInsiufficientFunds(money)) {
        return
    }

    console.log("User bet on " + bet)

    moveBalance(-money)

    generateRuleteRollNumber()

    adjustBalance(decideMultiplier(ruleteRoll, bet), money)

    checkIfMoneyNotZero()
}

function adjustBalance(multiplier, money) {
    moveBalance(Number(money * multiplier))
}

function moveBalance(amount) {
    totalBalance += amount
    renderBalance()
    console.log("Curent balance is " + totalBalance)
}

function decideMultiplier(n, bet) {
    if (bet === n) {
        decidedMultiplier = 36
    } else if ((n === 0 && bet !== 0) || (n !== 0 && bet === 0)) {
        decidedMultiplier = 0
    } else if (bet % 2 === n % 2) {
        decidedMultiplier = 2
    } else if (bet % 2 !== n % 2) {
        decidedMultiplier = 0
    } else {
        console.log("exception" +  bet + " " + n)
        decidedMultiplier = 0
    }
    console.log("Multiplier is " + decidedMultiplier)
    return decidedMultiplier
}

function userHasInsiufficientFunds(money) {
    if (totalBalance < money) {
        console.log("userHasInsiufficientFunds true")
        alert("Nedostatek peněz")
        return true
    } else {
        console.log("userHasInsiufficientFunds false")
        return false
    }
}

function defineMoney(money) {
    if (money === undefined) {
        money = Number(prompt("How much do you want to bet?"))
    }
    console.log("User bet " + money + " money")
    return money
}

function generateRuleteRollNumber() {
    ruleteRoll = Math.floor(Math.random() * 37)
    renderRulete()
    console.log("Random number is " + ruleteRoll)
}

function checkIfMoneyNotZero() {
    if (totalBalance <= 0) {
        Object.assign(
            document.getElementById("reset-btn"), {
                style: `display: block`
            }
        )
    } else {
        Object.assign(
            document.getElementById("reset-btn"), {
                style: `display: none`
            }
        )
    }
}

function resetMoney() {
    totalBalance = 1000
    renderBalance()
    checkIfMoneyNotZero()
}