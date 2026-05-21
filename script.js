let totalBalance = 0

function roll(bet, money) {
    adjustBalance(-money)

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
