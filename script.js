//Learned from freeCodeCamp.org - https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/javascript-algorithms-and-data-structures-projects/dragon-repeller
//Variables
let xp = 0;
let health = 100;
let gold = 50;
let currentWeaponIndex = 0;
let fighting;
let monsterHealth;
let inventory = ["stick"];
//DOM
const button1 = document.querySelector("#button1");
const button2 = document.querySelector("#button2");
const button3 = document.querySelector("#button3");
const text = document.querySelector("#text");
const xpText = document.querySelector("#xpText");
const healthText = document.querySelector("#healthText");
const goldText = document.querySelector("#goldText");
const monsterStats = document.querySelector("#monsterStats");
const monsterName = document.querySelector("#monsterName");
const monsterHealthText = document.querySelector("#monsterHealth");
const weapons = [
    {name:"stick", power:5},
    {name:"dagger", power:30},
    {name:"claw hammer", power:50},
    {name:"sword", power:100}
];
const monsters=[
    {
      name:"slime", 
      level:2, 
      health:15
    },
    {
      name:"fanged beast", 
      level:8, 
      health:60
    },
    {
      name:"dragon", 
      level:20, 
      health:300
    }
]
const locations = [
    {
      name: "town square",
      "button text": ["Go to store", "Go to cave", "Fight dragon"],
      "button functions": [goStore, goCave, fightDragon],
        text:"You are in the town square. You see a sign that says \"Store\"."
    },
    {
        name:"store",
        "button text": ["Buy 10 health (10 gold)", "Buy weapon (30 gold)", "Go to town square"],
        "button functions": [buyHealth, buyWeapon,goTown],
        text:"You enter the store."
      },
    {
    name: "cave",
    "button text": ["Fight slime", "Fight fanged beast", "Go to town square"],
    "button functions": [fightSlime, fightBeast, goTown],
    text: "You enter the cave. You see some monsters."
    },
    {
      name: "fight",
      "button text": ["Attack", "Dodge", "Run"],
      "button functions": [attack, dodge, goTown],
      text: "You are fighting a monster."
    },
    {
      name: "kill monster",
      "button text": ["Go to town square", "Go to town square", "???"],
      "button functions": [goTown, goTown, easterEgg],
      text: 'The monster screams "Arg!" as it dies. You gain experience points and find gold.'
    },
    {
      name: "lose",
      "button text": ["REPLAY?", "REPLAY?", "REPLAY?"],
      "button functions": [restart, restart, restart],
      text: "You die. Better luck next time!"
    },
    {
      name: "win",
      "button text": ["REPLAY?", "REPLAY?", "REPLAY?"],
      "button functions": [restart, restart, restart],
      text: "You defeat the dragon! The town is free and YOU WIN THE GAME!"
    },
    {
      name: "easter egg",
      "button text": ["2", "8", "Go to town square"],
      "button functions": [pickTwo, pickEight, goTown],
      text: "You find a secret game. Pick a number above. Ten numbers between 0 and 10 will be chosen at random. If your number is one of them, you win!"
    }
];

//Start the game in the town square
button1.onclick = goStore;
button2.onclick = goCave;
button3.onclick = fightDragon;

/**
 * Moves the player to a location: updates the buttons, what they do, and the text.
 * @param {object} location - One of the entries in locations.
 */
  function update(location) {
    monsterStats.style.display = "none";
    [button1, button2, button3].forEach((button, i) => {
      button.innerText = location["button text"][i];
      button.onclick = location["button functions"][i];
    });
    text.innerText = location.text;
  }

  function goTown() {
    update(locations[0]);
  }

  function goStore() {
    update(locations[1]);
    if (currentWeaponIndex >= weapons.length - 1) {
      showSellButton();
    }
  }

  function goCave() {
    update(locations[2]);
  }

/** Swaps the weapon button for a sell button once the player owns the best weapon. */
  function showSellButton() {
    button2.innerText = "Sell weapon for 15 gold";
    button2.onclick = sellWeapon;
  }

  function buyHealth() {
    if (gold < 10) {
      text.innerText = "You do not have enough gold to buy health.";
      return;
    }
    gold -= 10;
    health += 10;
    goldText.innerText = gold;
    healthText.innerText = health;
  }

  function buyWeapon() {
    if (gold < 30) {
      text.innerText = "You do not have enough gold to buy a weapon.";
      return;
    }
    gold -= 30;
    currentWeaponIndex++;
    goldText.innerText = gold;
    const newWeapon = weapons[currentWeaponIndex].name;
    inventory.push(newWeapon);
    text.innerText = "You now have a " + newWeapon + ". In your inventory you have: " + inventory.join(", ") + ".";
    if (currentWeaponIndex >= weapons.length - 1) {
      showSellButton();
    }
  }

  function sellWeapon() {
    if (inventory.length <= 1) {
      text.innerText = "Don't sell your only weapon!";
      return;
    }
    gold += 15;
    goldText.innerText = gold;
    const soldWeapon = inventory.shift();
    text.innerText = "You sold a " + soldWeapon + ". In your inventory you have: " + inventory.join(", ") + ".";
  }

  function fightSlime() {
    fighting = 0;
    goFight();
  }

  function fightBeast() {
    fighting = 1;
    goFight();
  }

  function fightDragon() {
    fighting = 2;
    goFight();
  }

/** Sets up a fight with the monster in `fighting`. */
  function goFight() {
    update(locations[3]);
    monsterHealth = monsters[fighting].health;
    monsterStats.style.display = "block";
    monsterName.innerText = monsters[fighting].name;
    monsterHealthText.innerText = monsterHealth;
  }

/** Plays one round: the monster attacks, then the player does. */
  function attack() {
    text.innerText = "The " + monsters[fighting].name + " attacks. You attack it with your " + weapons[currentWeaponIndex].name + ".";
    health = Math.max(0, health - getMonsterAttackValue(monsters[fighting].level));
    if (isMonsterHit()) {
      monsterHealth -= weapons[currentWeaponIndex].power + Math.floor(Math.random() * xp) + 1;
    } else {
      text.innerText += " You miss.";
    }
    healthText.innerText = health;
    monsterHealthText.innerText = Math.max(0, monsterHealth);
    if (health <= 0) {
      lose();
      return;
    }
    if (monsterHealth <= 0) {
      if (fighting === 2) {
        winGame();
      } else {
        defeatMonster();
      }
      return;
    }
    if (Math.random() <= .1&& inventory.length !== 1) {
      text.innerText += " Your " + inventory.pop() + " breaks.";
      currentWeaponIndex--;
    }
  }

/**
 * Calculates the attack value of a monster based on its level and the player's XP.
 * @param {number} level - The level of the monster.
 * @returns {number} The attack value of the monster, or 0 if the attack is dodged.
 */
  function getMonsterAttackValue(level) {
    const hit =(level * 5) - (Math.floor(Math.random() * xp));
    return hit>0 ? hit : 0;
  }


/**
 * Returns true if the player hits the monster, false on a miss.
 * The player has an 80% chance to hit, or 100% if the player's health is less than 20.
 * @returns {boolean}
 */
  function isMonsterHit() {
    return Math.random() > .2|| health < 20;
  }


/**
 * Updates the game text to reflect the dodge action from the current monster.
 */
  function dodge(){
    if (Math.random() < .2) {
      text.innerText = "You do not dodge the attack from the " + monsters[fighting].name + ".";
      health = Math.max(0, health - getMonsterAttackValue(monsters[fighting].level));
      healthText.innerText = health;
      if (health <= 0) {
        lose();
      }
    }else{
    text.innerText = "You dodge the attack from the " + monsters[fighting].name + ".";}
  }

/**
 * Updates the game state after defeating a monster.
 * Increases the player's gold based on the monster's level and updates the gold display.
 * Increases the player's experience points (XP) by the monster's level and updates the XP display.
 * Transitions the game to the "kill monster" location, which reflects the defeated monster's state.
 */
  function defeatMonster(){
    gold += Math.floor(monsters[fighting].level * 6.7);
    goldText.innerText = gold;
    xp += monsters[fighting].level;
    xpText.innerText = xp;
    update(locations[4]);
  }

/**
 * Updates the game state to reflect a loss.
 * Displays the losing message and sets up the UI for replay options.
 */
  function lose(){
    update(locations[5]);
  }

/**
 * Updates the game state to reflect a win.
 * Displays the winning message and sets up the UI for replay options.
 */

  function winGame(){
    window.support?.milestone({ title: "You beat the dragon!", text: "This game is free. If you had fun, you can leave a tip. It goes to me, Alex, and helps me keep building.", after: 1 });
    update(locations[6]);
  }

/**
 * Resets the player's stats and inventory to their initial values.
 * Sets XP to 0, gold to 50, and health to 100. Resets the current weapon
 * index to the starting weapon and clears the inventory to contain only the 
 * initial weapon. Updates the UI to reflect these changes and moves the 
 * player to the town square.
 */
  function restart(){
    xp = 0;
    xpText.innerText = xp;
    gold = 50;
    goldText.innerText = gold;
    health = 100;
    healthText.innerText = health;
    currentWeaponIndex = 0;
    inventory = ["stick"];
    goTown();
  }

/**
 * Updates the UI to play an Easter egg game.
 * The user is given a prompt to pick a number between 0 and 10.
 * If the number chosen matches one of the randomly chosen numbers, the user wins.
 * @function
 */
  function easterEgg(){
    update(locations[7]);
  }

/**
 * Runs an Easter egg game. The user is given a prompt to pick a number between 0 and 10.
 * If the number chosen matches one of the randomly chosen numbers, the user wins.
 * @function
 */
  function pickTwo(){
    pick(2);
  }

/**
 * Runs the Easter egg game, guessing the number 8.
 */
  function pickEight(){
    pick(8);
  }
  
/**
 * Runs an Easter egg game. The user is given a prompt to pick a number between 0 and 10.
 * The game then generates 10 random numbers between 0 and 10. If the user's number is included in the set of numbers, the user wins 20 gold.
 * Otherwise the user loses 10 health.
 * @param {number} guess The number chosen by the user.
 */
  function pick(guess){
    const numbers = [];
    while (numbers.length < 10) {
      numbers.push(Math.floor(Math.random() * 11));
    }
    text.innerText = "You picked " + guess +". Here are the random numbers:\n";
    for (let i = 0; i < numbers.length; i++) {
      text.innerText += numbers[i] + "\n";
    }
    if (numbers.includes(guess)) {
      text.innerText += "Right! You win 20 gold!";
      gold += 20;
      goldText.innerText = gold;
    }
    else {
      text.innerText += "Wrong! You lose 10 health!";
      health -= 10;
      healthText.innerText = health;
      if (health <= 0) {
        lose();
      }
    }
  }
