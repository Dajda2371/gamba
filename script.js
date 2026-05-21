let totalBalance = 1000

function roll(bet, money) {
    if (totalBalance < money) {
        return
    }

    if (money === undefined) {
        money = Number(prompt("How much do you want to bet?"))
    }

    adjustBalance(-money)
    console.log(money)

    let n = Math.floor(Math.random() * 37)

    if (bet === n) {
        adjustBalance(36, money)
    } else if (n === 0 && bet !== 0) {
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

function adjustBalance(multiplier, money) {
    totalBalance += Number(money * multiplier)
    console.log(totalBalance)
}
