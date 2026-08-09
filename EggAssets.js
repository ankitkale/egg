(function (lib, img, cjs) {

var p; // shortcut to reference prototypes

// library properties:
lib.properties = {
	width: 400,
	height: 400,
	fps: 30,
	color: "#999999",
	manifest: []
};

// stage content:
(lib.EggAssets = function() {
	this.initialize();

	// Layer 1
	this.instance = new lib.Egg();

	// Layer 2
	this.instance_1 = new lib.Avocado();

	this.addChild(this.instance_1,this.instance);
}).prototype = p = new cjs.Container();
p.nominalBounds = new cjs.Rectangle(-358.5,-206.4,1117,812.8);


// symbols:
(lib.Egg = function() {
	this.initialize();

	// Layer 4
	this.shape = new cjs.Shape();
	this.shape.graphics.beginFill("#FFFF00").beginStroke().moveTo(-155.6,155.5).curveTo(-220,91.1,-220,-0).curveTo(-220,-91.1,-155.6,-155.6).curveTo(-91.1,-220,-0,-220).curveTo(91.1,-220,155.5,-155.6).curveTo(220,-91.1,220,-0).curveTo(220,91.1,155.5,155.5).curveTo(91.1,220,-0,220).curveTo(-91.1,220,-155.6,155.5).closePath();
	this.shape.setTransform(-80,6.4);

	// Layer 5
	this.shape_1 = new cjs.Shape();
	this.shape_1.graphics.beginFill("#FFFFFF").beginStroke().moveTo(-254.2,374.5).curveTo(-343.6,343.6,-412.5,287.4).curveTo(-481.5,231.1,-519.3,158.2).curveTo(-558.5,82.7,-558.5,0).curveTo(-558.5,-82.7,-519.3,-158.2).curveTo(-481.5,-231.1,-412.5,-287.3).curveTo(-343.6,-343.6,-254.2,-374.5).curveTo(-161.6,-406.4,-60.2,-406.4).curveTo(42.5,-406.4,152.6,-374.9).curveTo(261.7,-343.6,352.4,-288.7).curveTo(447,-231.3,500.5,-160.4).curveTo(558.5,-83.6,558.5,-2.6).curveTo(558.5,78.4,500.5,156).curveTo(447,227.7,352.4,286.1).curveTo(261.6,342.1,152.6,374.1).curveTo(42.4,406.4,-60.2,406.4).curveTo(-161.6,406.4,-254.2,374.5).closePath();

	this.addChild(this.shape_1,this.shape);
}).prototype = p = new cjs.Container();
p.nominalBounds = new cjs.Rectangle(-558.5,-406.4,1117,812.8);


(lib.Avocado = function() {
	this.initialize();

	// Layer 4
	this.shape = new cjs.Shape();
	this.shape.graphics.beginFill("#996633").beginStroke().moveTo(-155.6,155.5).curveTo(-220,91.1,-220,-0).curveTo(-220,-91.1,-155.6,-155.6).curveTo(-91.1,-220,-0,-220).curveTo(91.1,-220,155.5,-155.6).curveTo(220,-91.1,220,-0).curveTo(220,91.1,155.5,155.5).curveTo(91.1,220,-0,220).curveTo(-91.1,220,-155.6,155.5).closePath();
	this.shape.setTransform(-80,6.4);

	// Layer 5
	this.shape_1 = new cjs.Shape();
	this.shape_1.graphics.beginFill("#CBD32C").beginStroke().moveTo(-254.2,374.5).curveTo(-343.6,343.6,-412.5,287.4).curveTo(-481.5,231.1,-519.3,158.2).curveTo(-558.5,82.7,-558.5,0).curveTo(-558.5,-82.7,-519.3,-158.2).curveTo(-481.5,-231.1,-412.5,-287.3).curveTo(-343.6,-343.6,-254.2,-374.5).curveTo(-161.6,-406.4,-60.2,-406.4).curveTo(42.5,-406.4,152.6,-374.9).curveTo(261.7,-343.6,352.4,-288.7).curveTo(447,-231.3,500.5,-160.4).curveTo(558.5,-83.6,558.5,-2.6).curveTo(558.5,78.4,500.5,156).curveTo(447,227.7,352.4,286.1).curveTo(261.6,342.1,152.6,374.1).curveTo(42.4,406.4,-60.2,406.4).curveTo(-161.6,406.4,-254.2,374.5).closePath();

	this.addChild(this.shape_1,this.shape);
}).prototype = p = new cjs.Container();
p.nominalBounds = new cjs.Rectangle(-558.5,-406.4,1117,812.8);

})(lib = lib||{}, images = images||{}, createjs = createjs||{});
var lib, images, createjs;