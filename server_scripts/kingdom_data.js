global.kingdoms = {}
global.players = {}
if (!global.invites) {
    global.invites = {}
}
const DATA_PATH = 'kubejs/data/kingdoms.json'

global.loadKingdomData = () => {
    let data = JsonIO.read(DATA_PATH)

    if (!data) {
        data = {
            kingdoms: {},
            players: {}
        }

        JsonIO.write(DATA_PATH, data)
    }

    global.kingdoms = data.kingdoms
    global.players = data.players
}

global.saveKingdomData = () => {
    JsonIO.write(DATA_PATH, {
        kingdoms: global.kingdoms,
        players: global.players
    })
}

global.removeKingdomData = kingdomId => {
    let clan = global.kingdoms[kingdomId]

    if (!clan) return false

    clan.members.forEach(memberName => {
        if (!global.players[memberName]) {
            global.players[memberName] = {
                kingdom: '',
                role: ''
            }
        } else {
            global.players[memberName].kingdom = ''
            global.players[memberName].role = ''
        }
    })

    delete global.kingdoms[kingdomId]
    global.saveKingdomData()

    return true
}

global.removePlayerFromKingdom = playerName => {
    let pinfo = global.players[playerName]

    if (!pinfo || !pinfo.kingdom) {
        return false
    }

    let kingdomId = pinfo.kingdom
    let clan = global.kingdoms[kingdomId]

    if (!clan) {
        return false
    }

    if (clan.members.indexOf(playerName) === -1) {
        return false
    }

    let newMembers = []
    for (let i = 0; i < clan.members.length; i++) {
        if (clan.members[i] !== playerName) {
            newMembers.push(clan.members[i])
        }
    }
    clan.members = newMembers

    global.players[playerName].kingdom = ''
    global.players[playerName].role = ''

    global.saveKingdomData()

    return true
}

global.loadKingdomData()