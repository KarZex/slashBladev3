import { world, system, Entity,ItemComponentTypes  } from "@minecraft/server";
import { bladeData } from "./blade";
import { bladeImmuneEntities } from "./config"
import { print,isMoving,applyBladeDamage,setBladeDamage,callDamage,playBladeSound,addProudSoul,Vector2Sub,getVector3E, absVector3 } from "./usefulFunction"

//Attacks

export function summonBladeShadow(user,color,thita){
    const spawn = user.dimension.spawnEntity(`zex:bladeshadow`,user.location);
    spawn.triggerEvent(`${color}`);
    spawn.setProperty(`zex:rotate`,thita);
    spawn.setProperty(`zex:rotatey`,Math.floor(user.getRotation().y));
    //spawn.setRotation({y:user.getRotation().y,x:0});
}

export function summonBladeShadow2(user,color,thita){
    try{
        const spawn = user.dimension.spawnEntity(`zex:bladeshadow`,{ x:user.location.x,y:user.location.y-1.5,z:user.location.z });
        spawn.triggerEvent(`${color}`);
        spawn.setProperty(`zex:rotate`,thita);
        spawn.setProperty(`zex:rotatey`,Math.floor(user.getDynamicProperty(`rotate`)));
        //spawn.setRotation({y:user.getDynamicProperty(`rotate`),x:0});
    }catch{}
}

export function summonBladeShadow3(pos,rot,d,color,thita){
    const spawn = d.spawnEntity(`zex:bladeshadow`,pos);
    spawn.triggerEvent(`${color}`);
    spawn.setProperty(`zex:rotate`,thita);
    spawn.setProperty(`zex:rotatey`,rot);
    //spawn.setRotation({y:rot,x:0});
}

export function SummonedswordLine( user,blade,bladeSlot ){
    const bladeItemEnch = blade.getComponent(ItemComponentTypes.Enchantable);
    if( bladeItemEnch.hasEnchantment("minecraft:power") && 2 <= bladeSlot.getDynamicProperty("ProudSoul") ){
        const level = bladeItemEnch.getEnchantment(`minecraft:power`).level;
        user.dimension.playSound(`mob.endermen.portal`,user.location,{ pitch:1.5, volume:3 });
        const power = 1;
        const O = user.location;
        const V = user.getViewDirection();
        addProudSoul(-2,bladeSlot);
        const FirePos = {
        x: O.x,
        y: O.y + 1.62,
        z: O.z 
        }
        const shootView = {
        x: V.x * power,
        y: V.y * power,
        z: V.z * power 
        }
        const color = bladeData[`${blade.typeId.split(`:`)[1]}`]["color"];
        const fire = user.dimension.spawnEntity(`safire:summonedsword`,FirePos,{ spawnEvent:`zex:projectile` });
        fire.getComponent(`minecraft:projectile`).owner = user;
        fire.triggerEvent(`${color}`);
        fire.getComponent(`minecraft:projectile`).shoot( shootView );
        fire.setDynamicProperty(`damage`,level)
    }
}

export async function rapidSlash( user,blade,sound,color ){
    const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
    const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const damage = callDamage( blade,level ) / 6;
    let sound2 = `item.trident.throw`
    if( sound != `swingblade.c` ){
        sound2 = sound;
    }
    user.playAnimation(`animation.bladehuman.a7`);
    let abs_v = 20;
    let d = user.getViewDirection();
    if( user.getDynamicProperty(`zex:lockon`) != undefined ){
        const lockonTarget = world.getEntity(user.getDynamicProperty(`zex:lockon`));
        const P1 = lockonTarget.location;
        if( world.scoreboard.getObjective(`bladesword`).getScore( lockonTarget ) > 0 ){
            user.clearVelocity();
            user.addEffect(`resistance`,10,{ amplifier:255,showParticle:false });
            //print(victims2[0].entity.typeId)
            user.dimension.playSound(`mob.shulker.teleport`,lockonTarget.location,{ pitch:1.2, volume:3 });
            user.teleport(lockonTarget.location);
            abs_v = 0;
        }
        else{
            const ds = Vector2Sub(user.location,P1);
            d = getVector3E(ds);
            user.teleport(user.location,{ rotation:{ x:-Math.sin(d.y) * 180 / Math.PI,y:( - Math.PI/2 + Math.atan2(d.z,d.x)) * 180 / Math.PI } });
            abs_v = absVector3(ds) > 20? 20 : absVector3(ds);

        }
        //print( `x${Math.floor(d.x*100)/100}, y${Math.floor(d.y*100)/100}, z${Math.floor(d.z*100)/100},abs_v${Math.floor(abs_v*100)/100}` )
    }
    await system.waitTicks(1);
	user.applyKnockback({ x:abs_v*d.x,z:abs_v*d.z },0);
    // const victims2 = user.dimension.getEntities({ location:user.location,maxDistance:16,scoreOptions:[ { objective:`bladesword`,minScore:0 } ] })
    // if( victims2.length > 0 ){
    //     user.clearVelocity();
    //     user.addEffect(`resistance`,10,{ amplifier:255,showParticle:false });
    //     //print(victims2[0].entity.typeId)
    //     user.dimension.playSound(`mob.shulker.teleport`,victims2[0].location,{ pitch:1.2, volume:3 });
    //     user.teleport(victims2[0].location);
    // }
    await system.waitTicks(3);
    for( let i = 0; i < 6; i++ ){
        playBladeSound(user,sound2);
        //user.dimension.spawnParticle(`minecraft:large_explosion`,user.location);
        summonBladeShadow(user,color,(i%2)*90+30+30*Math.random());
        rangeAttack(user,damage,false,0,4,false,1);
        await system.waitTicks(1);
    }
}

export async function risingStar( user,blade,sound,color ){
    const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
    const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const damage = callDamage( blade,level ) / 6;
    let sound2 = `item.trident.throw`
    if( sound != `swingblade.c` ){
        sound2 = sound;
    }
    user.playAnimation(`animation.bladehuman.a7`);
	user.addEffect(`resistance`,12,{ amplifier:255 });
    for( let i = 0; i < 6; i++ ){
        playBladeSound(user,sound2);
        user.dimension.spawnParticle(`minecraft:large_explosion`,user.location);
        summonBladeShadow(user,color,(i%2)*90+30+30*Math.random());
        rangeAttack(user,damage,false,0,4,false,1);
		user.applyKnockback({ x:0,z:0 },0.5);
        const victims1 = user.dimension.getEntities({location:user.location,maxDistance:3,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
        const victims2 = user.dimension.getEntities({location:user.location,maxDistance:3,scoreOptions:[ { objective:`bladesword`,minScore:0 } ] } );
        const victims = victims1.concat(victims2);
        victims.forEach( entity => { entity.applyKnockback({ x:0,z:0 },0.5) } )
        await system.waitTicks(2);
    }
}

export function rangeAttack(user,damage,knockback,knockbackpower,range,Isfire,combo){
    const victims1 = user.dimension.getEntities({location:user.location,maxDistance:range,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
    const victims2 = user.dimension.getEntities({location:user.location,maxDistance:range,scoreOptions:[ { objective:`bladesword`,minScore:0 } ] } );
    const victims = victims1.concat(victims2);
	if( victims.length > 0 ){
		setBladeDamage(1,user);
		for( let i = 0; i < victims.length; i++ ){
			if( victims[i].nameTag != user.nameTag ){
				try{
                    applyBladeDamage( user,victims[i],damage );
		            victims[i].applyKnockback({ x:0,z:0 },0);
                    if(knockback == true){
                        const d = user.getViewDirection();
                        const abs_v = 2;
					    victims[i].applyKnockback({ x:abs_v*d.x,z:abs_v*d.z },knockbackpower);
                        victims[i].dimension.spawnParticle(`minecraft:critical_hit_emitter`,{x:victims[i].location.x,y:victims[i].location.y+1,z:victims[i].location.z});
                    }
				}
				catch{}
				world.scoreboard.getObjective(`blade`).addScore(user,7 * ( 1 + 0.5 * combo));
				if( Isfire ){
					victims[i].setOnFire(5);
				}
			}
		}
	}
	else{
        const victims3 = user.dimension.getEntities({location:user.location,maxDistance:range*1.5,excludeTypes:bladeImmuneEntities });
        if( victims3.length > 1 ){
			world.scoreboard.getObjective(`blade`).addScore(user,-12);
        }
	}
}


export function rangeAttackE(user,loc,d,damage,pos,range){
    const victims1 = d.getEntities({location:loc,maxDistance:range,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
    const victims2 = d.getEntities({location:loc,maxDistance:range,scoreOptions:[ { objective:`bladesword`,minScore:0 } ],excludeNames:[ user.nameTag ] } );
    const victims = victims1.concat(victims2);
	if( victims.length > 0 ){
		for( let i = 0; i < victims.length; i++ ){
			if( victims[i].nameTag != user.nameTag ){
				try{
                    applyBladeDamage( user,victims[i],damage );
				}
				catch{}
			}
		}
	}
}

export async function bladeComboG1( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level ) * 0.8;
	let knockback = false;
	let knockbackpower = 0.5;
	let comboG = 1;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a1`);
    //user.playAnimation(`animation.sword.gcombo1`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,30);
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    //provocation(user,comboG);
}

export async function bladeComboG2( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level ) * 0.8;
	let knockback = false;
	let knockbackpower = 0.5;
	let comboG = 2;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a2`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,150);
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    //provocation(user,comboG);
}

export async function bladeComboG3( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level ) / 2;
	let knockback = false;
	let knockbackpower = 0.5;
	let comboG = 3;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a3`);

    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,45);
    await system.waitTicks(3);
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,60);
    
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    //provocation(user,comboG);
}
export async function bladeComboG3_C( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level ) * 1.5;
	let knockback = true;
	let knockbackpower = 0.7;
	let comboG = 3;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a5`);
    //attack
	await system.waitTicks(1);
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,45);
    user.dimension.playSound(`mob.wither.hurt`,user.location,{ pitch:0.55, volume:3 });
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
}

export async function bladeComboG4_A( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level ) * 2;
	let knockback = true;
	let knockbackpower = 0.7;
	let comboG = 4;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a6`);
    //attack
	await system.waitTicks(7);
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,330);
    user.dimension.playSound(`mob.wither.hurt`,user.location,{ pitch:0.55, volume:3 });
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
}

export async function bladeComboG4_B( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level );
	let knockback = true;
	let knockbackpower = 0.5;
	let comboG = 4;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a4`);
    //attack
	for( let i = 0; i < 6; i++ ){
		rangeAttack(user,d/6,false,0,5,isFire,1);
		playBladeSound(user,sound);
		summonBladeShadow(user,color,90*(i%2)+15+60*Math.random());
		await system.waitTicks(2);
	}
	await system.waitTicks(8);
    rangeAttack(user,d*1.5,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,0);
    user.dimension.playSound(`mob.wither.hurt`,user.location,{ pitch:0.55, volume:3 });
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
}
export async function bladeComboA1( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level );
	let knockback = false;
	let knockbackpower = 0.5;
	let comboG = 1;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a9`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,30);
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
}
export async function bladeComboA2( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level );
	let knockback = false;
	let knockbackpower = 0.5;
	let comboG = 2;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a10`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,210);
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
}
export async function bladeComboA3( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level );
	let knockback = true;
	let knockbackpower = 0.5;
	let comboG = 3;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a11`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,30);
    user.dimension.playSound(`mob.wither.hurt`,user.location,{ pitch:0.55, volume:3 });
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    world.scoreboard.getObjective(`aircomboA`).setScore(user,0);
}
export async function bladeComboA3_B( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level )/2;
	let knockback = true;
	let knockbackpower = 1;
	let comboG = 3;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a12`);
    //attack
    rangeAttack(user,d,false,knockbackpower,5,isFire,comboG/2);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,60);
	await system.waitTicks(3);
	user.applyKnockback({ x:0,z:0 },1);
    rangeAttack(user,d,true,1,8,isFire,comboG/2);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,75);
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
}
export async function bladeComboA4_B( user,blade,sound ){
    //pre
	const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);
	const level = world.scoreboard.getObjective(`blade`).getScore(user);
    const color = bladeData[`${blade.typeId.split(`:`)[1]}`][`color`];
	let d = callDamage( blade,level )*2;
	let knockback = true;
	let knockbackpower = -1;
	let comboG = 4;
    let isFire = false;
    if(bladeItemEnch.hasEnchantment("minecraft:fire_aspect")){
        isFire = true;
    }
    user.playAnimation(`animation.bladehuman.a13`);
    //attack
    rangeAttack(user,d,knockback,knockbackpower,5,isFire,comboG);
    playBladeSound(user,sound);
    summonBladeShadow(user,color,270);
    user.dimension.playSound(`mob.wither.hurt`,user.location,{ pitch:0.55, volume:3 });
    //after
	world.scoreboard.getObjective(`printlevel`).setScore(user,100);
    world.scoreboard.getObjective(`aircomboA`).setScore(user,0);
}

export async function provocation(user) {
    const victims = user.dimension.getEntities({location:user.location,maxDistance:16,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
    if( victims.length > 0 ){
        world.scoreboard.getObjective(`printlevel`).setScore(user,100);
        world.scoreboard.getObjective(`blade`).addScore(user,32);
        user.playSound(`mob.blaze.shoot`);
        for( let i = 0; i < victims.length; i++ ){
            if( victims[i].nameTag != user.nameTag ){
                victims[i].addEffect(`speed`,600,{ amplifier:1 });
                victims[i].addEffect(`strength`,600,{ amplifier:1 });
                user.dimension.spawnParticle(`minecraft:bleach`,{x:victims[i].location.x,y:victims[i].location.y+1.8,z:victims[i].location.z});
                applyBladeDamage( user,victims[i],0.1 );
            }
        }
        //print(`succcess`);
    }
}