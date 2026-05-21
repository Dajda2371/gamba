let totalBalance = 1000

function roll(bet, money) {
    if (userHasInsiufficientFunds(money)) {
        return
    }

    money = defineMoney(money)

    moveBalance(-money)

    let n = Math.floor(Math.random() * 37)

    decideMultiplier()
}

function adjustBalance(multiplier, money) {
    moveBalance(Number(money * multiplier))
}

function moveBalance(amount) {
    totalBalance += amount
    console.log(totalBalance)
}

function decideMultiplier(n, bet) {
    if (bet === n) {
        adjustBalance(36, money)
    } else if ((n === 0 && bet !== 0) || (n !== 0 && bet === 0)) {
        adjustBalance(0, money)
    } else if (bet % 2 === n % 2) {
        adjustBalance(2, money)
    } else if (bet % 2 !== n % 2) {
        adjustBalance(0, money)
    } else {
        console.log("exception" +  bet + " " + n)
        adjustBalance(0, money)
    }
}

function userHasInsiufficientFunds(money) {
    if (totalBalance < money) {
        console.log("userHasInsiufficientFunds true")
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
    console.log("Current bet is " + money)
    return money
}