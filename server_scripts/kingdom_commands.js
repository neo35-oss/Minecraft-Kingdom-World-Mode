ServerEvents.commandRegistry(event => {
    const { commands: Command } = event 
    const StringArgumentType = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType')

    event.register(
        Command.literal('kingdom')
        .then (
            Command.literal('help').executes(ctx => {
                let player = ctx.source.player

                player.tell('Kingdom Commands:')
                player.tell('/kingdom help')
                player.tell('/kingdom create <name>')
                player.tell('/kingdom info'),
                player.tell('/kingdom yarrakyigit')

                return 1
            })
        )
        .then(
            Command.literal('pinfo').executes(ctx => {
                let player = ctx.source.player
                let name = player.name.string
                let pinf = global.players[name]

                if (pinf) {
                    player.tell(`Kingdom = ${pinf.kingdom} | Role = ${pinf.role}`)
                } else {
                    player.tell('Oyuncu verin yok.')
                }

                return 1
            })
        )
        .then(
            Command.literal('create')
                .then(
                    Command.argument('name', StringArgumentType.word())
                        .executes(ctx => {
                            let player = ctx.source.player
                            let playerName = player.name.string
                            let kingdomName = StringArgumentType.getString(ctx, 'name')
                            let kingdomId = kingdomName.toLowerCase()

                            if (!global.players[playerName]) {
                                global.players[playerName] = {
                                    kingdom: '',
                                    role: ''
                                }
                            }

                            if (global.players[playerName].kingdom !== '') {
                                player.tell('Zaten bir krallığın var.')
                                return 0
                            }

                            if (global.kingdoms[kingdomId]) {
                                player.tell('Bu isimde bir krallık zaten var.')
                                return 0
                            }

                            global.kingdoms[kingdomId] = {
                                name: kingdomName,
                                king: playerName,
                                members: [playerName],
                                resources: {
                                    gold: 1000,
                                    food: 0,
                                    wood: 0,
                                    stone: 0
                                },
                                level: 1
                            }

                            global.players[playerName].kingdom = kingdomId
                            global.players[playerName].role = 'king'

                            global.saveKingdomData()

                            player.tell(`${kingdomName} krallığını kurdun! Sen Kralsın!`)

                            return 1
                        })
                )
        )
        .then(
            Command.literal('remove')
                .executes(ctx => {
                    let player = ctx.source.player
                    let playerName = player.name.string
                    let pinfo = global.players[playerName]

                    if (!pinfo || !pinfo.kingdom) {
                        player.tell('Silinecek bir krallığın yok.')
                        return 0
                    }

                    if (pinfo.role !== 'king') {
                        player.tell('Krallığı sadece King silebilir.')
                        return 0
                    }

                    let kingdomId = pinfo.kingdom
                    let success = global.removeKingdomData(kingdomId)

                    if (success) {
                        player.tell('Krallık başarıyla silindi.')
                    } else {
                        player.tell('Krallık bulunamadı.')
                    }

                    return 1
                })
        )
        .then(
            Command.literal('info').executes(ctx => {
                let player = ctx.source.player
                let name = player.name.string
                let inf = global.players[name]

                if (inf && inf.kingdom) {
                    let clan = global.kingdoms[inf.kingdom]

                    player.tell(`Name: ${clan.name}`)
                    player.tell(`King: ${clan.king}`)
                    if (clan.members.length > 1) {
                        player.tell(`Members: ${clan.members.join(', ')}`)
                    }
                    player.tell(`Krallık Hazinesi: ${clan.resources.gold} Gold`)
                    player.tell(`Wood: ${clan.resources.wood}`)
                    player.tell(`Stone: ${clan.resources.stone}`)
                    player.tell(`Food: ${clan.resources.food}`)
                    player.tell(`Krallık Seviyesi: ${clan.level}`)

                } else {
                    player.tell('Herhangi bir krallığa üye değilsin. /kingdom create <name> ile bir krallık kurabilirsin.')
                }

                return 1
            })
        )
        .then(
            Command.literal('invite')
                .then(
                    Command.argument('name', StringArgumentType.word())
                        .executes(ctx => {
                            let player = ctx.source.player
                            let playerName = player.name.string
                            let inviteName = StringArgumentType.getString(ctx, 'name')

                            let pinfo = global.players[playerName]

                            if (!pinfo || !pinfo.kingdom) {
                                player.tell('Bir krallığın yok.')
                                return 0
                            }

                            if (pinfo.role !== 'king') {
                                player.tell('Sadece King davet gönderebilir.')
                                return 0
                            }

                            let kingdomId = pinfo.kingdom
                            let clan = global.kingdoms[kingdomId]

                            if (!clan) {
                                player.tell('Krallık bulunamadı.')
                                return 0
                            }

                            if (clan.members.indexOf(inviteName) !== -1) {
                                player.tell('Bu oyuncu zaten krallıkta.')
                                return 0
                            }

                            if (global.players[inviteName] && global.players[inviteName].kingdom) {
                                player.tell('Bu oyuncunun zaten bir krallığı var.')
                                return 0
                            }

                            global.invites[inviteName] = kingdomId

                            global.saveKingdomData()

                            player.tell(`${inviteName} oyuncusuna davet gönderildi.`)
                            
                            let invitedPlayer = player.server.getPlayer(inviteName)

                            if (invitedPlayer) {
                                invitedPlayer.tell(
                                    `${playerName} seni ${clan.name} krallığına davet etti.`
                                )

                                invitedPlayer.tell('Kabul etmek için: /kingdom accept')
                                invitedPlayer.tell('Reddetmek için: /kingdom decline')
                            }

                            return 1
                        })
                )
        )
        .then(
            Command.literal('accept').executes(ctx => {
                let player = ctx.source.player
                let playerName = player.name.string
                let kingdomId = global.invites[playerName]

                if (!kingdomId) {
                    player.tell('Hiçbir davetin yok.')
                    return 0
                }

                let clan = global.kingdoms[kingdomId]

                if (!clan) {
                    player.tell('Krallık bulunamadı.')
                    return 0
                }

                clan.members.push(playerName)
                global.players[playerName] = {
                    kingdom: kingdomId,
                    role: 'member'
                }
                delete global.invites[playerName]
                global.saveKingdomData()

                player.tell(`Hoşgeldin ${clan.name} krallığına!`)
                return 1
            })
        )
        .then(
            Command.literal('decline').executes(ctx => {
                let player = ctx.source.player
                let playerName = player.name.string

                if (!global.invites[playerName]) {
                    player.tell('Hiçbir davetin yok.')
                    return 0
                }

                delete global.invites[playerName]
                global.saveKingdomData()

                player.tell('Daveti reddeddin.')
                return 1
            })
        )
        .then(
            Command.literal('kick')
                .then(
                    Command.argument('name', StringArgumentType.word())
                        .executes(ctx => {
                            let player = ctx.source.player
                            let playerName = player.name.string
                            let kickName = StringArgumentType.getString(ctx, 'name')

                            let pinfo = global.players[playerName]

                            if (!pinfo || !pinfo.kingdom) {
                                player.tell('Bir krallığın yok.')
                                return 0
                            }

                            if (pinfo.role !== 'king') {
                                player.tell('Sadece King oyuncu çıkarabilir.')
                                return 0
                            }

                            if (kickName === playerName) {
                                player.tell('Kendini krallıktan atamazsın.')
                                return 0
                            }

                            let kingdomId = pinfo.kingdom
                            let clan = global.kingdoms[kingdomId]

                            if (!clan) {
                                player.tell('Krallık bulunamadı.')
                                return 0
                            }

                            if (clan.members.indexOf(kickName) === -1) {
                                player.tell('Böyle bir oyuncu krallıkta yok.')
                                return 0
                            }

                            let success = global.removePlayerFromKingdom(kickName)

                            if (!success) {
                                player.tell('Oyuncu çıkarılamadı.')
                                return 0
                            }

                            player.tell(`${kickName} krallıktan çıkarıldı.`)

                            let kickedPlayer = player.server.getPlayer(kickName)
                            if (kickedPlayer) {
                                kickedPlayer.tell(`${clan.name} krallığından çıkarıldın.`)
                            }

                            return 1
                        })
                )
        )
    )
})