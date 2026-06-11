BlockEvents.broken(event => {
    event.player.tell('Kırılan blok: ' + event.block.id)
})

BlockEvents.broken(event => {
    if (event.block.id.includes("_log")) {
        event.player.tell("aynen aynen neler yapıyor piçler");
    }
})