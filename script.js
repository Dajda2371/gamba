let totalBalance = 1000

function roll(bet, money) {
    if (userHasInsiufficientFunds(money)) {
        return
    }

    money = defineMoney(money)

    moveBalance(-money)

    let n = Math.floor(Math.random() * 37)

    adjustBalance(decideMultiplier(n, bet), money)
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
        return 36
    } else if ((n === 0 && bet !== 0) || (n !== 0 && bet === 0)) {
        return 0
    } else if (bet % 2 === n % 2) {
        return 2
    } else if (bet % 2 !== n % 2) {
        return 0
    } else {
        console.log("exception" +  bet + " " + n)
        return 0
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