(function(window) {
	var Piece = function(canvas, config)
	{
		this.initialize(canvas, config);
	}
	var p = Piece.prototype = new BasePiece();
	//
	p.initialize = function(canvas, config)
	{
		BasePiece.prototype.initialize.call(this, canvas, config);
	}


	p.onKeyUp = function(e)
	{
		BasePiece.prototype.onKeyUp.call(this, e);
		var c = String.fromCharCode(e.which);
		if (c=="E") this.initGraphics(this.config.egg);
		else if (c=="A") this.initGraphics(this.config.avocado);
		if (!this.config.debug) return;
	}

	p.setSize = function(w,h,dpr)
	{
		this.dpr = dpr;
		w = this.width = Math.floor(w*dpr);
		h = this.height = Math.floor(h*dpr);
		log("setSize",w,h);
		this.lastResize = this.tickLast;
	}

	p.start = function()
	{
		BasePiece.prototype.start.apply(this);
		log("start",this.width);
		this.lastResize = -100;
		//
		var cfg = getQueryParam("t")!="a" ? this.config.egg : this.config.avocado;
		this.initGraphics(cfg);
		this.setRotation(this.config.startRandom ? Math.random()*360 : 0);
	}
	
	p.initGraphics = function(cfg)
	{
		var r = 0;
		if (this.egg && this.egg.parent)
		{		
			r = this.egg.rotation;
			this.egg.parent.removeChild(this.egg);
		}
		this.egg = new cfg.asset();
		this.stage.addChild(this.egg);
		//TODO: fix: shape_1 is depending on asset export and not explicit!
		this.egg.shape_1.shadow = new Shadow(this.config.shadowColor, 0,0, this.config.shadowSize);
		//
		this.createPolygonFromPath(cfg.path);
		//
		log(r);
		this.setRotation(r);
	}
	
	p.createPolygonFromPath = function(path)
	{
		//path: [px0,py0, cx0,cy0,px1,py1, cx1,cy1,px2,py2, ...]
		var n = path.length;
		var p = new Point();
		var xys = [];
		for (var i=0;i<n-4;i+=4)
		{
			var args = path.slice(i,i+6);
			var len = BezierUtil.approxLength2d.apply(null, args);
			var d = 10/len;
			for (var t=0;t<1;t+=d)
			{
				args[6] = t;
				args[7] = p;
				BezierUtil.interpolate2d.apply(null, args);
				xys.push(p.x,p.y);
			}
		}
		log("createPolygonFromPath, n: "+xys.length/2);
		this.polygon = Polygon.fromXYArray(xys);
		//debug lines etc
		if (0)
		{
			var g = this.egg.addChild(new Shape()).graphics.s("#0000ff",1);
			var r = 2;
			g.mt(xys[0],xys[1]);
			for (var i=0;i<xys.length;i+=2)
			{	
				g.lt(xys[i],xys[i+1]);
			}
			var c = this.polygon.getCentroid();
			g.mt(c.x,c.y).dc(c.x,c.y,5);
			
			g.s("#ff0000",2).mt(0,0).dc(0,0,5);
			//temp
			this.egg.removeChild(this.egg.shape);
		}
	}
	
	p.setRotation = function(degrees)
	{
		var r = ((degrees%360) + 360)%360;//0..360
		this.egg.rotation = r;
		//
		var poly = this.polygon.transformAroundXY(0,0, 0,0,r/180*Math.PI);
		//var poly = this.polygon.transform(0,0,r/180*Math.PI);
		var rect = poly.getRect(), rw = rect.width, rh = rect.height;
		//
		var w = this.width, h = this.height;
		var scale = rw/rh<w/h ? h/rh : w/rw;
		this.egg.scaleX = this.egg.scaleY = scale;
		this.egg.x = (w-rw*scale)/2 -rect.x*scale;
		this.egg.y = (h-rh*scale)/2 -rect.y*scale;
	}
	


	p.update = function()
	{
		if (this.tickLast-this.lastResize>this.config.resizeInterval)
		{
			this.setRotation(this.egg.rotation + this.config.speed);
		}
		else
		{
			this.setRotation(this.egg.rotation);
		}
		return true;
	}

	
	
	window.Piece = Piece;
	
	
	
}(window));

