PlayerEvents.loggedIn(event => {
    let player = event.player
    let name = player.name.string

    player.tell(`${name} Hoşgeldin!`)
})

PlayerEvents.loggedOut(event => {
    let player = event.player
    let name = player.name.string

    event.server.runCommandSilent(
        `say ${name} siktirip gitti!`
    )
})