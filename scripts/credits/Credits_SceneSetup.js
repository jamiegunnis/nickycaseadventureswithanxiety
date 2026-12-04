Loader.addSounds([
	{ id:"music_credits", src:"sounds/music/upbeatcreditMIX.mp3" }
]);

SceneSetup.credits = function(){

	// Evolving Play edition: reaching the credits after act 4 completes the last round for the Playground.
	if(window.EP_actFinished && _ && _.CHAPTER==4) window.EP_actFinished(4);

	// BYE TABS
	publish("hide_tabs");

	Game.resetScene();
	Game.clearText();

	// RESET HP
	HP.reset();

	// Background
	var bg = new BG_Credits();
	Game.scene.children.push(bg);

};