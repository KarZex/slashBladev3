import { world, system, EquipmentSlot, EntityComponentTypes, TicksPerSecond, ItemComponentTypes,EnchantmentType, EntityDamageCause, EnchantmentTypes, EffectType, EffectTypes, Effect, EntityIsShakingComponent, InputButton, EntitySwingSource, EntityInitializationCause, ItemStack  } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { bladeData } from "./blade";
import { classReg, drive, slashdimension } from "./saData";
import "./compornents";
import { Vector2Add,addProudSoul,playBladeSound,isMoving ,applyBladeDamage, Vector3Add,roundTo,print,setBladeDamage,callDamage,Vector2Sub ,getVector3E,DistanceVector3, absVector3 } from "./usefulFunction";
import { summonBladeShadow2,SummonedswordLine,rangeAttackE,rapidSlash,risingStar,bladeComboG1,bladeComboG2,bladeComboG3,bladeComboG3_C,bladeComboG4_A,bladeComboG4_B,bladeComboA1,bladeComboA2,bladeComboA3,bladeComboA3_B,bladeComboA4_B, summonBladeShadow3,provocation  } from "./attacks";
import { bladeImmuneEntities,bladeNoEnemyStepEntities,SNEAK_TIME } from "./config";

const Rank = [ `D`,`C`,`B`,`A`,`1S`,`2S`,`3S`,`3S` ];

world.beforeEvents.playerInteractWithEntity.subscribe( e => {
	if( e.target.typeId == "zex:bladeshadow" ){
		e.cancel = true;
	}
} )

world.afterEvents.entityHurt.subscribe( e => {
	if( e.hurtEntity.typeId == `player` && e.hurtEntity.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand).typeId.includes(`blade:`) ){
		const sneak = world.scoreboard.getObjective(`sneaking`).getScore(user);
		if( 1 <= sneak && sneak < SNEAK_TIME ){
			for( let i = 0; i < 30; i++ ){//random.totem
				e.hurtEntity.dimension.spawnParticle(`minecraft:totem_particle`);
				e.hurtEntity.dimension.playSound(`random.totem`,e.hurtEntity.location);
			}
			
		}
	}
} )

world.beforeEvents.playerBreakBlock.subscribe( e => {
	const block = e.block;
	const dimensiontype = e.dimension.id;
	const dimension = world.getDimension(dimensiontype);
	if( (block.typeId.includes(`short_grass`) || block.typeId.includes(`tall_grass`)) && world.gameRules.doTileDrops ){
		system.run(() => {
			dimension.runCommand(`loot spawn ${block.location.x+0.5} ${block.location.y+0.5} ${block.location.z+0.5} loot "blocks/seeds"`);
		});
	}
} )

world.afterEvents.entityHurt.subscribe( e => {
	const player = e.hurtEntity;
	if( player.typeId == `minecraft:player` ){
		world.scoreboard.getObjective(`blade`).addScore(player,-16);
	} 
} )

function findTargetInCone(player,entityOption,entityOption2) {
    const headLocation = player.getHeadLocation();
    const viewDir = player.getViewDirection(); // 正規化されたベクトル (x, y, z)
	const DETECTION_ANGLE = Math.PI / 12; // ±30度 (約0.523ラジアン)

    // 周囲のエンティティを全取得（負荷軽減のため次元ベースで距離制限をかける）
    const entities1 = player.dimension.getEntities(entityOption)
    const entities2 = player.dimension.getEntities(entityOption2)
	const entities = entities1.concat(entities2)

    let closestTarget = null;

    for (const entity of entities) {
        // ターゲットへのベクトルを計算
        const entityLoc = entity.location;
        const toEntity = {
            x: entityLoc.x - headLocation.x,
            y: entityLoc.y - headLocation.y,
            z: entityLoc.z - headLocation.z
        };

        const distance = Math.sqrt(toEntity.x ** 2 + toEntity.y ** 2 + toEntity.z ** 2);
        if (distance === 0 ) continue;

        // ターゲットへの方向ベクトルを正規化
        const toEntityProj = {
            x: toEntity.x / distance,
            y: toEntity.y / distance,
            z: toEntity.z / distance
        };

        // 視線ベクトルとターゲットへのベクトルの内積を計算 (cosθ)
        const dotProduct = (viewDir.x * toEntityProj.x) + (viewDir.y * toEntityProj.y) + (viewDir.z * toEntityProj.z);
        
        // 内積から角度(ラジアン)を逆算
        const angle = Math.acos(Math.min(Math.max(dotProduct, -1), 1));

        // 角度が ±π/6 の範囲内か判定
        if (angle <= DETECTION_ANGLE) {
			closestTarget = entity;
        }
    }

    return closestTarget;
}

function bladeInstant( user,blade ){
	const bladeId = blade.typeId.split(`:`)[1];
	if (bladeData[`${bladeId}`].hasOwnProperty(`ench1`)){
		user.runCommand(`enchant @s ${bladeData[`${bladeId}`][`ench1`][`id`]} ${bladeData[`${bladeId}`][`ench1`][`lvl`]}`);
	}
	if (bladeData[`${bladeId}`].hasOwnProperty(`ench2`)){
		user.runCommand(`enchant @s ${bladeData[`${bladeId}`][`ench2`][`id`]} ${bladeData[`${bladeId}`][`ench2`][`lvl`]}`);
	}
	if (bladeData[`${bladeId}`].hasOwnProperty(`ench3`)){
		user.runCommand(`enchant @s ${bladeData[`${bladeId}`][`ench3`][`id`]} ${bladeData[`${bladeId}`][`ench3`][`lvl`]}`);
	}
	if (bladeData[`${bladeId}`].hasOwnProperty(`ench4`)){
		user.runCommand(`enchant @s ${bladeData[`${bladeId}`][`ench4`][`id`]} ${bladeData[`${bladeId}`][`ench4`][`lvl`]}`);
	}
	if( bladeData[`${bladeId}`].hasOwnProperty(`ench5`) ){
		user.runCommand(`enchant @s ${bladeData[`${bladeId}`][`ench5`][`id`]} ${bladeData[`${bladeId}`][`ench5`][`lvl`]}`);
	}
	if( bladeData[`${bladeId}`].hasOwnProperty(`insa`) && bladeData[`${bladeId}`][`rare`] == "epic" ){
		blade.setDynamicProperty("sa",`${bladeData[`${bladeId}`][`insa`]}`);
	}
	blade.setDynamicProperty("killCount",0);
	blade.setDynamicProperty("ProudSoul",0);
	blade.setDynamicProperty("Refine",0);
	blade.setDynamicProperty("rare",bladeData[`${bladeId}`][`rare`]);

	if( user.getDynamicProperty("userXp") == undefined ){
		user.setDynamicProperty("userXp",0);
	}
	blade.setDynamicProperty("damage",bladeData[`${bladeId}`][`damage`]);
	blade.setDynamicProperty("damagemax",bladeData[`${bladeId}`][`damageplus`]);
	const attack = bladeData[`${bladeId}`][`damage`];
	const mac = bladeData[`${bladeId}`][`damageplus`];
	blade.setLore([
		{ translate : `script.blade:${blade.getDynamicProperty("rare")}.name` },
		{ text : `§rKillCount: ${blade.getDynamicProperty("killCount")}`},
		{ text :`§rProudSoul: ${blade.getDynamicProperty("ProudSoul")}`},
		{ text:`§rRefine: ${blade.getDynamicProperty("Refine")}`},
		//{ text:``},
		{ rawtext : [ { text: `§rSA:`},{ translate: `script.sa:${blade.getDynamicProperty("sa")}.name`}]},
		//{ text:`§r§4RankAttackDamage`},
		{ text:`§r§6B-SS§r/§cSSS§r/§5Limit`},
		{ text:`§r§6+${attack}.0§r/§c+${attack}.0§r/§5+${mac}.0`}
	]);
}

function bladeSoulcal( user,blade ){
	const xp = user.getTotalXp();
	const bladeId = blade.typeId.split(`:`)[1];
	const Tblade = user.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand);
	if ( Tblade.getComponent(ItemComponentTypes.Durability).damage < blade.getDynamicProperty(`currentDurability`) ){
		blade.setDynamicProperty("currentDurability",Tblade.getComponent(ItemComponentTypes.Durability).damage);
		const Refine = blade.getDynamicProperty("Refine") + 1;
		blade.setDynamicProperty("Refine",Refine);
		blade.setDynamicProperty("damagemax",bladeData[`${bladeId}`][`damageplus`] + Refine);
		const lore = blade.getLore();
		lore[3] = `§rRefine: ${Refine}`;
		lore[6] = `§r§6+${bladeData[`${bladeId}`][`damage`]}.0§r/§c+${blade.getDynamicProperty("damage")}.0§r/§5+${blade.getDynamicProperty("damagemax")}.0`;
		blade.setLore(lore);
	}
	if( Tblade.getComponent(ItemComponentTypes.Enchantable).getEnchantments().length > 0 && blade.getDynamicProperty("rare") == "uncommon" ){
		blade.setDynamicProperty("rare","rare");
		const lore = blade.getLore();
		lore[0] = { translate : `script.blade:${blade.getDynamicProperty("rare")}.name` };
		blade.setLore(lore);
	}
	if( Tblade.nameTag != undefined && lade.getDynamicProperty("rare") == "rare" ){
		blade.setDynamicProperty("rare","epic");
		Tblade.nameTag = `§d${Tblade.nameTag}`;
		const lore = blade.getLore();
		lore[0] = { translate : `script.blade:${blade.getDynamicProperty("rare")}.name` };
		blade.setLore(lore);
		blade.setDynamicProperty("sa","slashdimension");
	}
	if ( blade.getDynamicProperty(`damagemax`) - bladeData[`${bladeId}`][`damage`] < user.level ){
		blade.setDynamicProperty("damage",blade.getDynamicProperty(`damagemax`));
		const lore = blade.getLore();
		lore[6] = `§r§6+${bladeData[`${bladeId}`][`damage`]}.0§r/§c+${blade.getDynamicProperty("damage")}.0§r/§5+${blade.getDynamicProperty("damagemax")}.0`;
		blade.setLore(lore);
	}
	else{
		blade.setDynamicProperty("damage",user.level + bladeData[`${bladeId}`][`damage`]);
		const lore = blade.getLore();
		lore[6] = `§r§6+${bladeData[`${bladeId}`][`damage`]}.0§r/§c+${blade.getDynamicProperty("damage")}.0§r/§5+${blade.getDynamicProperty("damagemax")}.0`;
		blade.setLore(lore);
	}
	if( xp > user.getDynamicProperty("userXp") ){
		addProudSoul(3*(xp - user.getDynamicProperty("userXp")),blade);
		user.setDynamicProperty("userXp",xp);
	}
	else{
		user.setDynamicProperty("userXp",xp);
	}
}

async function bladeOff(user,blade,attacktime,offtime,bladetime,attacktype,isprovocation){
	try{
		let doprovocation = false;
		if( isprovocation ){
			doprovocation = true
		}
		for( let i = 0; i < attacktime; i++ ){
			await system.waitTicks(1);
			if( world.scoreboard.getObjective(`attacktype`).getScore(user) != attacktype ){
				return;
			}
			if( isMoving(user) ){
				doprovocation = false
			}
		}
		world.scoreboard.getObjective(`bladeOff`).setScore(user,bladetime);
		if( offtime > 0 ){
			await system.waitTicks(offtime);
			user.playSound(`block.lantern.break`,{ pitch:1.8, volume:5 });
		}
		if( doprovocation ){
			provocation(user)
		}
		await system.waitTicks(bladetime-offtime);
		user.addTag(`bladeunused`);

	}catch{  }
}

async function bladeSwing( user,blade,IsOnGround,sound ){
	let sound2 = `item.trident.throw`;
	if( sound != `swingblade.c` ){
		sound2 = sound;
	}
	if(IsOnGround == true){
		const combo = world.scoreboard.getObjective(`groundcomboA`).getScore(user);

		const time =  user.getDynamicProperty(`BladeStartOn`);
		//print(`${time}`)
		if( combo == 0 ){
			bladeComboG1(user,blade,sound);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,1);
			world.scoreboard.getObjective(`attacktype`).setScore(user,1);
			bladeOff(user,blade,20,0,0,1,true);
		}
		if( combo == 1 ){
			bladeComboG2(user,blade,sound);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,2);
			world.scoreboard.getObjective(`attacktype`).setScore(user,2);
			bladeOff(user,blade,20,0,0,2,true);
		}
		if( combo == 2 && time >= 10 ){
			bladeComboG3(user,blade,sound2);
			world.scoreboard.getObjective(`combocool`).setScore(user,40);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,3);
			world.scoreboard.getObjective(`attacktype`).setScore(user,3);
			bladeOff(user,blade,20,20,30,3,true);
		}
		if( combo == 2 && time < 10 ){
			bladeComboG3_C(user,blade,sound2);
			world.scoreboard.getObjective(`combocool`).setScore(user,40);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
			world.scoreboard.getObjective(`attacktype`).setScore(user,3);
			bladeOff(user,blade,20,15,30,3,false);
		}
		if( combo == 3 && time > 30 ){
			bladeComboG4_A(user,blade,sound2);
			world.scoreboard.getObjective(`combocool`).setScore(user,40);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
			world.scoreboard.getObjective(`attacktype`).setScore(user,4);
			bladeOff(user,blade,20,20,30,4,false);
		}
		if( combo == 3 && time <= 30 ){
			bladeComboG4_B(user,blade,sound2);
			world.scoreboard.getObjective(`combocool`).setScore(user,40);
			world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
			world.scoreboard.getObjective(`attacktype`).setScore(user,4);
			bladeOff(user,blade,40,20,30,4,false);
		}
		//world.scoreboard.getObjective(`combocool`).setScore(user,20);
	}
	else if(IsOnGround == false){
		user.addEffect(`slow_falling`,40,{ amplifier:1 });
		user.addEffect(`levitation`,2,{ amplifier:16 });
		const combo = world.scoreboard.getObjective(`aircomboA`).getScore(user);
		const time =  world.scoreboard.getObjective(`combocool`).getScore(user);
		if( combo == 0 ){
			bladeComboA1(user,blade,sound2);
			world.scoreboard.getObjective(`aircomboA`).setScore(user,1);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`attacktype`).setScore(user,1);
			bladeOff(user,blade,25,10,15,1,true);
		}
		if( combo == 1 ){
			bladeComboA2(user,blade,sound2);
			world.scoreboard.getObjective(`aircomboA`).setScore(user,2);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`attacktype`).setScore(user,2);
			bladeOff(user,blade,25,10,15,2,true);
		}
		if( combo == 2 && time > 10 ){
			bladeComboA3(user,blade,sound2);
			world.scoreboard.getObjective(`aircomboA`).setScore(user,0);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`attacktype`).setScore(user,3);
			bladeOff(user,blade,25,10,15,3,false);
		}
		if( combo == 2 && time <= 10 ){
			bladeComboA3_B(user,blade,sound2);
			world.scoreboard.getObjective(`aircomboA`).setScore(user,3);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`attacktype`).setScore(user,3);
			bladeOff(user,blade,20,10,20,3,true);
		}
		else if( combo == 3 ){
			bladeComboA4_B(user,blade,sound2);
			world.scoreboard.getObjective(`aircomboA`).setScore(user,0);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
			world.scoreboard.getObjective(`attacktype`).setScore(user,4);
			bladeOff(user,blade,20,10,20,4,false);
		}
		//world.scoreboard.getObjective(`combocool`).setScore(user,20);
	}
}
function bladeSwingProjectile( user ){
	////({location:user.location,maxDistance:1.5,closest:1,excludeNames:[ user.nameTag ] });
	const victims = user.dimension.getEntities({location:user.location,maxDistance:5,excludeNames:[ user.nameTag ] });
	if( victims.length > 0 ){
		for( let i = 0; i < victims.length; i++ ){
			if( victims[i].hasComponent(EntityComponentTypes.Projectile) ){
				if( victims[i].getComponent(EntityComponentTypes.Projectile).owner != undefined && victims[i].getComponent(EntityComponentTypes.Projectile).owner.nameTag == user.nameTag ){
					continue;
				}
				else{
					victims[i].getComponent(EntityComponentTypes.Projectile).owner = user;
					const V_0 = victims[i].getVelocity();
					//reflect the projectile
					const V_t = {
						x: V_0.x * -1.5,
						y: V_0.y * -1.5,
						z: V_0.z * -1.5
					}
					victims[i].clearVelocity();
					victims[i].applyImpulse(V_t);

				}
			}
		}
	}
}


world.afterEvents.playerSwingStart.subscribe( async e => {
	const user  = e.player;
	const blade = e.heldItemStack;
	if( blade != undefined && blade.typeId.includes(`blade:`) && e.swingSource == EntitySwingSource.Attack ){
		SummonedswordLine(user,blade,user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand));
	}
})

world.afterEvents.itemStartUse.subscribe( async e => {
	const player = e.source;
	const blade = player.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
	if ( blade.typeId.includes(`blade:`) ){
		const time =  world.scoreboard.getObjective(`combocool`).getScore(player);
		player.setDynamicProperty(`BladeStartOn`,time);
		//print(time)
		player.addTag(`bladeremain`);
	}
} )

world.afterEvents.itemReleaseUse.subscribe( async e => {
	const user = e.source;
	const bladecool = world.scoreboard.getObjective(`bladecool`).getScore(user);
	const blade = user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
	const Tblade = user.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand);
	const dmgCom = Tblade.getComponent(ItemComponentTypes.Durability);	
	user.removeTag(`bladeremain`)
	if( world.scoreboard.getObjective(`bladeOff`).getScore(user) > 0  ){ return; }
	bladeSoulcal( user,blade );
	user.removeTag(`bladeunused`);
	if ( e.itemStack.typeId.includes(`blade:`) && e.useDuration > 100010 && dmgCom.damage < dmgCom.maxDurability ){
		const bladeId = e.itemStack.typeId.split(`:`)[1];
		const sound = bladeData[`${bladeId}`][`sound`];
		const color = bladeData[`${bladeId}`][`color`];
		if( user.isSneaking && (user.isOnGround) && user.inputInfo.getMovementVector().y >= 0 ){
			rapidSlash(user,blade,sound,color);
			world.scoreboard.getObjective(`attacktype`).addScore(user,-1);
			bladeOff(user,blade,25,10,5,world.scoreboard.getObjective(`attacktype`).getScore(user),false);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
		}
		else if( user.isSneaking && user.isOnGround && user.inputInfo.getMovementVector().y < 0 ){
			risingStar(user,blade,sound,color);
			world.scoreboard.getObjective(`attacktype`).addScore(user,-1);
			bladeOff(user,blade,25,10,5,world.scoreboard.getObjective(`attacktype`).getScore(user),false);
			world.scoreboard.getObjective(`combocool`).setScore(user,20);
		}
		else if( user.isSneaking && !user.isOnGround ){
			while( true ){
				if( !user.isOnGround ){
					user.applyKnockback({ x:0,z:0 },-5);
					//world.scoreboard.getObjective(`around`).setScore(user,8);
					user.addEffect(`resistance`,20,{ amplifier:255 });
					user.dimension.spawnParticle(`minecraft:large_explosion`,user.location);
					await system.waitTicks(1);
				}
				else{
					break;
				}

			}
		}
		else {
			bladeSwing( user,blade,user.isOnGround,sound,color );
		}
	}
	else if( e.itemStack.typeId.includes(`blade:`) && blade.getDynamicProperty("sa") != undefined && e.useDuration <= 100010 && dmgCom.damage < dmgCom.maxDurability ){
		const classRef = classReg[blade.getDynamicProperty("sa")];
		const sa = new classRef();
		if( sa.cost <= blade.getDynamicProperty("ProudSoul") ){
			setBladeDamage(1,user);
        	addProudSoul(-sa.cost,blade);
			sa.fireSa( blade,user );

		}
	}
	else if ( dmgCom.damage == dmgCom.maxDurability ){
		const xp = user.level;
		const ProudSoul = blade.getDynamicProperty("ProudSoul");
		const damage = dmgCom.damage;
		const bladeId = e.itemStack.typeId.split(`:`)[1];
		if( ProudSoul/5 >= damage){
			const soul = Tblade.getDynamicProperty("ProudSoul") - damage*5
			Tblade.setDynamicProperty("ProudSoul",soul);
			dmgCom.damage = 0;
			const lore = Tblade.getLore();
			lore[2] = `§rProudSoul: ${soul}`;
			Tblade.setDynamicProperty("currentDurability",Tblade.getComponent(ItemComponentTypes.Durability).damage);
			const Refine = Tblade.getDynamicProperty("Refine") + 1;
			Tblade.setDynamicProperty("Refine",Refine);
			Tblade.setDynamicProperty("damagemax",bladeData[`${bladeId}`][`damageplus`] + Refine);
			lore[3] = `§rRefine: ${Refine}`;
			lore[6] = `§r§6+${bladeData[`${bladeId}`][`damage`]}.0§r/§c+${Tblade.getDynamicProperty("damage")}.0§r/§5+${Tblade.getDynamicProperty("damagemax")}.0`;
			Tblade.setLore(lore);
			user.getComponent("minecraft:inventory").container.setItem(user.selectedSlotIndex, Tblade);
		}
		else{
			dmgCom.damage = dmgCom.maxDurability - Math.floor(ProudSoul/5);
			Tblade.setDynamicProperty("ProudSoul",0);
			user.getComponent("minecraft:inventory").container.setItem(user.selectedSlotIndex, Tblade);
			const lore = Tblade.getLore();
			lore[2] = `§rProudSoul: 0`;
			Tblade.setDynamicProperty("currentDurability",Tblade.getComponent(ItemComponentTypes.Durability).damage);
			const Refine = Tblade.getDynamicProperty("Refine") + 1;
			Tblade.setDynamicProperty("Refine",Refine);
			Tblade.setDynamicProperty("damagemax",bladeData[`${bladeId}`][`damageplus`] + Refine);
			lore[3] = `§rRefine: ${Refine}`;
			lore[6] = `§r§6+${bladeData[`${bladeId}`][`damage`]}.0§r/§c+${Tblade.getDynamicProperty("damage")}.0§r/§5+${Tblade.getDynamicProperty("damagemax")}.0`;
			Tblade.setLore(lore);
			user.getComponent("minecraft:inventory").container.setItem(user.selectedSlotIndex, Tblade);
		}
	}
} )

// world.afterEvents.entityHitEntity.subscribe( e => {
// 	const attacker = e.damagingEntity;
// 	const victim = e.hitEntity;
// 	if( attacker.typeId == `minecraft:player` ){
// 		if( attacker.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand).typeId.includes(`blade:`) ){
// 			const score = world.scoreboard.getObjective(`blade`).getScore( attacker );
// 			const blade = attacker.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
// 			//e.hitEntity.applyDamage(callDamage(blade,score),{ cause:EntityDamageCause.entityAttack,damagingEntity:attacker })
// 			//setBladeDamage(1,attacker);
// 			const bladeId = blade.typeId.split(`:`)[1];
// 			const sound = bladeData[`${bladeId}`][`sound`];
// 			const color = bladeData[`${bladeId}`][`color`];
// 			const vict = e.hitEntity;
// 			world.scoreboard.getObjective(`blade`).addScore(attacker,7);
// 			world.scoreboard.getObjective(`printlevel`).setScore(attacker,100);
// 			// if( world.scoreboard.getObjective(`meleeup`).getScore( attacker ) == 0 ){
// 			// 	vict.applyKnockback(0,0,0,0.5);
// 			// 	world.scoreboard.getObjective(`meleeup`).setScore( attacker,15 );
// 			// }
// 			// else{
// 			// 	const vect = attacker.getViewDirection();
// 			// 	vict.applyKnockback(vect.x,vect.z,2,-0.25);
// 			// }
// 			bladeSwing( attacker,blade,attacker.isOnGround,sound,color );
// 		}

// 	}
// } )

world.afterEvents.projectileHitBlock.subscribe( e => {
	const projectile = e.projectile;
	if( projectile.typeId == "safire:summonedsword" ){
		projectile.dimension.playSound("item.trident.hit",e.location,{ pitch:2, volume:5 });
		projectile.triggerEvent(`zex:end_projectile`);
	}
} )

world.afterEvents.projectileHitEntity.subscribe( async e => {
	const vict = e.getEntityHit().entity;
	const attacker = e.source;
	if( bladeNoEnemyStepEntities.includes(vict.typeId)  ){ return; }
	if( e.projectile.typeId.includes("absorb") ){
		if( attacker.nameTag != vict.nameTag ){
			e.projectile.remove();
			const classRef = classReg[`${e.projectile.typeId.split(`:`)[1]}`];
			const sa = new classRef();
			const dmg = callDamage(attacker.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand),world.scoreboard.getObjective(`blade`).getScore(attacker));
			vict.applyDamage(dmg,{ cause:`magic`,damagingEntity:e.source });
			world.scoreboard.getObjective(`blade`).addScore(e.source,10);
			world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);
			e.dimension.spawnParticle(`minecraft:crop_growth_emitter`,attacker.location);
			const PHealth = attacker.getComponent(EntityComponentTypes.Health).currentValue;
			const PMHealth = attacker.getComponent(EntityComponentTypes.Health).effectiveMax;
			attacker.getComponent(EntityComponentTypes.Health).setCurrentValue(Math.min(PHealth + dmg,PMHealth));
		}
	}
	else if( e.projectile.typeId == "safire:summonedsword" ){
		const classRef = classReg[`${e.projectile.typeId.split(`:`)[1]}`];
		if( e.projectile.getDynamicProperty(`damage`) == undefined ){ e.projectile.setDynamicProperty(`damage`,0); }
		const dmg = e.projectile.getDynamicProperty(`damage`);
		let vict = e.getEntityHit().entity;
		e.dimension.playSound("item.trident.hit",e.location,{ pitch:2, volume:5 });
		applyBladeDamage( e.source,vict,dmg );
		let gunName = e.projectile.typeId;
		e.projectile.triggerEvent(`zex:end_projectile`);
		e.projectile.addTag(`end_projectile`);
		e.projectile.setDynamicProperty(`eid`,vict.id);
		e.projectile.setDynamicProperty(`eloc`,Vector2Sub(vict.location,e.location));
		e.projectile.clearVelocity();

		vict.setDynamicProperty(`bladesword`,e.source.id);
		world.scoreboard.getObjective(`bladesword`).setScore(vict,100);
		
		world.scoreboard.getObjective(`blade`).addScore(e.source,7);
		world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);

		if( e.projectile.hasTag(`lighting_swords`) ){
			e.dimension.spawnEntity(`minecraft:lightning_bolt`,e.location);
		}
		if( e.projectile.hasTag(`explode_swords`) ){
			e.dimension.createExplosion(e.location,1,{ breaksBlocks:false });
		}
	}
	else if( e.projectile.typeId == "safire:drive" ){
		const classRef = classReg[`${e.projectile.typeId.split(`:`)[1]}`];
		const sa = new classRef();
		const color = e.projectile.getDynamicProperty(`color`);
		const dmg = e.projectile.getDynamicProperty(`dmg`);
		const rot = e.projectile.getDynamicProperty(`rotate`)
		const blade = e.source.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
		const level = world.scoreboard.getObjective(`blade`).getScore(e.source);
		let d = callDamage( blade,level );
		e.getEntityHit().entity.applyKnockback({ x:0,z:0 },0)


		for( let i = 0; i < 6; i++ ){
			e.getEntityHit().entity.clearVelocity()
			e.getEntityHit().entity.teleport(e.location);
			//e.projectile.teleport(e.location);
			rangeAttackE(e.source,e.location,e.dimension,d/6,e.location,3);
			e.dimension.playSound( `item.trident.throw`,e.location,{ pitch:0.7, volume:3 });
			summonBladeShadow3(e.location,rot,e.dimension,color,90*(i%2)+15+60*Math.random());
			world.scoreboard.getObjective(`blade`).addScore(e.source,2);
			world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);
			await system.waitTicks(2);
		}
		for( let i = 0; i < 8; i++ ){
			e.getEntityHit().entity.teleport(e.location);
			//e.projectile.teleport(e.location);
			await system.waitTicks(1);
		}
		rangeAttackE(e.source,e.location,e.dimension,d*1.5,e.location,3);
		summonBladeShadow3(e.location,rot,e.dimension,color,60);
		//const dmg = sa.damage + callDamage(attacker.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand),world.scoreboard.getObjective(`blade`).getScore(attacker));;
		//let vict = e.getEntityHit().entity;
		//vict.applyDamage(dmg,{ cause:`override`,damagingEntity:e.source });
		//let gunName = e.projectile.typeId
		world.scoreboard.getObjective(`blade`).addScore(e.source,7);
		world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);
	}
	else if( e.projectile.typeId == "safire:vdrive" ){
		const classRef = classReg[`${e.projectile.typeId.split(`:`)[1]}`];
		const sa = new classRef();
		const dmg = sa.damage + callDamage(attacker.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand),world.scoreboard.getObjective(`blade`).getScore(attacker));;
		let vict = e.getEntityHit().entity;
		applyBladeDamage( e.source,vict,dmg );
		let gunName = e.projectile.typeId;
		user.applyKnockback({ x:0,z:0 },1);
		world.scoreboard.getObjective(`blade`).addScore(e.source,7);
		world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);
	}
	else if( e.projectile.typeId == "safire:flamethrower" ){
		const classRef = classReg[`${e.projectile.typeId.split(`:`)[1]}`];
		const sa = new classRef();
		const dmg = sa.damage + callDamage(attacker.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand),world.scoreboard.getObjective(`blade`).getScore(attacker));
		let vict = e.getEntityHit().entity;
		applyBladeDamage( e.source,vict,dmg );
		vict.setOnFire(5);
		let gunName = e.projectile.typeId;
		world.scoreboard.getObjective(`blade`).addScore(e.source,7);
		world.scoreboard.getObjective(`printlevel`).setScore(e.source,100);
	}
})

world.afterEvents.entityItemDrop.subscribe( e => {
	const items = e.items;
	for( let i = 0; i < items.length; i++ ){
		const itemEntity = items[i]
		if( itemEntity.getComponent(EntityComponentTypes.Item).itemStack.typeId.includes(`blade:`) ){
			const blade = itemEntity.getComponent(EntityComponentTypes.Item).itemStack;
			const V = itemEntity.getVelocity()
			const bladeDropEntity = itemEntity.dimension.spawnEntity(`zex:blade_drop_item`,itemEntity.location);
			//bladeDropEntity.addItem(blade)
			bladeDropEntity.getComponent(EntityComponentTypes.Inventory).container.setItem(0,blade);
			bladeDropEntity.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${blade.typeId}`);
			bladeDropEntity.addEffect(`invisibility`,19999999,{ showParticles:false });
			//print(`${bladeDropEntity.getComponent(EntityComponentTypes.Equippable).isValid}`)
			bladeDropEntity.applyImpulse(V);
			itemEntity.remove();
		}
	}
} )

world.afterEvents.entityHitEntity.subscribe( e => {
	const victim = e.hitEntity;
	const attacker = e.damagingEntity;
	if( victim.typeId == "zex:blade_drop_item" ){
		const blade = victim.getComponent(EntityComponentTypes.Inventory).container.getItem(0);

		if( attacker.getComponent(EntityComponentTypes.Inventory).container.emptySlotsCount > 0 ){
			attacker.addItem(blade);
			victim.remove()
		}
	}
} )

world.afterEvents.playerInteractWithEntity.subscribe( e => {
	const victim = e.target;
	const attacker = e.player;
	if( victim.typeId == "zex:blade_drop_item" ){
		const blade = victim.getComponent(EntityComponentTypes.Inventory).container.getItem(0);
		if( attacker.getComponent(EntityComponentTypes.Inventory).container.emptySlotsCount > 0 ){
			attacker.addItem(blade);
			victim.remove()
		}
	}
} )

world.afterEvents.entityDie.subscribe( e => {
	try{
		const killer = e.damageSource.damagingEntity;
		if( killer.typeId == `minecraft:player` ){
			if( killer.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand).typeId.includes(`blade:`) ){
				const loc = e.deadEntity.location;
				const blade = killer.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
				const lore = blade.getLore();
				const kill = blade.getDynamicProperty("killCount") + 1;
				blade.setDynamicProperty("killCount",kill);
				if( world.gameRules.doMobLoot ){
					killer.dimension.runCommand(`loot spawn ${loc.x} ${loc.y} ${loc.z} loot ps`);
				}
				if( kill >= 1000 ){
					lore[1] = `§r§4KillCount: ${kill}`;
					lore[5] = `§r§6B-A§r/§cS-SSS§r/§5Limit`
				}
				else {
					lore[1] = `§rKillCount: ${kill}`;
				}
				blade.setLore(lore);
			}

		}
		if( e.deadEntity.typeId == `wither` && world.gameRules.doMobLoot ){
			const loc = e.deadEntity.location;
			const blade = new ItemStack(`blade:sange`,1);
			//const V = itemEntity.getVelocity()
			const bladeDropEntity = e.deadEntity.dimension.spawnEntity(`zex:blade_drop_item`,loc);
			//bladeDropEntity.addItem(blade)
			bladeDropEntity.getComponent(EntityComponentTypes.Inventory).container.setItem(0,blade);
			bladeDropEntity.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${blade.typeId}`);
			bladeDropEntity.addEffect(`invisibility`,19999999,{ showParticles:false });
			//print(`${bladeDropEntity.getComponent(EntityComponentTypes.Equippable).isValid}`);
		}
	}catch{}

})


world.beforeEvents.entityHurt.subscribe( e => {
	if( e.hurtEntity.typeId == `minecraft:player` ){
		const player = e.hurtEntity;
		const attacker = e.damageSource.damagingEntity;
		if( player.isSneaking && player.isOnGround && world.scoreboard.getObjective(`sneaking`).getScore(player) < 40 && player.hasTag(`bladeunused`)){
			e.cancel = true;
			//Just blocking
			//print(`${Boolean(world.scoreboard.getObjective(`sneaking`).getScore( player ) <= SNEAK_TIME)}`)
			if( world.scoreboard.getObjective(`sneaking`).getScore( player ) <= SNEAK_TIME ){
				system.runTimeout( () => {
					if( attacker ){
						player.addEffect(`resistance`,10,{ amplifier:255 })
						attacker.addEffect(`slowness`,100,{ amplifier:1 });
						attacker.addEffect(`weakness`,100,{ amplifier:1 });
						attacker.addEffect(`blindness`,100,{ amplifier:1 });
						player.dimension.playSound(`random.totem`,player.location,{ volume:2 });
						player.dimension.spawnParticle(`minecraft:totem_particle`,player.location);
						world.scoreboard.getObjective(`blade`).addScore( player, 48 );
						player.applyKnockback({x:0,z:0},0);
						
					}
				},0 );
			}
			else{
				system.runTimeout( () => {
					player.addEffect(`resistance`,10,{ amplifier:255 })
					//world.scoreboard.getObjective(`blade`).addScore( player, -8 );	
					player.dimension.playSound(`item.shield.block`,player.location,{ volume:3 });
					player.applyKnockback({x:0,z:0},0);
				},0 );
			}
		}
	}
} )

system.afterEvents.scriptEventReceive.subscribe( e => {
	if( e.id == "zex:end_projectile" ){	
		const projectile = e.sourceEntity;
		const target = world.getEntity(projectile.getDynamicProperty(`eid`));
		if( target != undefined && world.scoreboard.getObjective(`bladesword`).getScore(target) > -1 ){
			const locp = projectile.getDynamicProperty(`eloc`);
			projectile.tryTeleport(Vector2Add(locp,target.location));
		}
		else{
			projectile.triggerEvent(`zex:despawn`);
		}
	}
	if( e.id == "zex:skinid" ){	
		const loc = e.sourceEntity.location;
		const blade = e.sourceEntity.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand)
		blade.setDynamicProperty(`sa`,e.message);
		//print(`${bladeDropEntity.getComponent(EntityComponentTypes.Equippable).isValid}`)
	}
	if( e.id == "zex:drive" ){
		//print(`animation`);
		const color = e.sourceEntity.getDynamicProperty(`color`);
		const rotate = e.sourceEntity.getDynamicProperty(`rotate`);
		const dmg = e.sourceEntity.getDynamicProperty(`dmg`);
		const deg = Math.floor(Math.random()*180);
		summonBladeShadow2(e.sourceEntity,color,deg);
		summonBladeShadow2(e.sourceEntity,color,360-deg);
		e.sourceEntity.dimension.playSound( `item.trident.throw`,e.sourceEntity.location,{ pitch:0.7, volume:3 });
	}
	else if( e.id == "zex:setsa" ){	
		const user = e.sourceEntity;
		const bladeSlot = user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
		const Tblade = user.getComponent(EntityComponentTypes.Equippable).getEquipment(EquipmentSlot.Mainhand);
		bladeSlot.setDynamicProperty(`sa`,e.message);
		const lore = bladeSlot.getLore();
		lore[3] = `§rSA: ${bladeSlot.getDynamicProperty("sa")}`;
		bladeSlot.setLore(lore);
	}
	else if( e.id == "zex:blade_sa_horming"){
		const missile = e.sourceEntity;
		try{
			if( missile.getComponent("projectile").owner == undefined ){
				return;
			}
		}catch{ return; }
		const player = missile.getComponent("projectile").owner;
		//const E = player.getEntitiesFromViewDirection({ ignoreBlockCollision:false,includePassableBlocks:false,includeLiquidBlocks:true  });
		const P0 = missile.location;
		//print(missile.getDynamicProperty(`targetId`))
		if( player.getDynamicProperty(`zex:lockon`) == undefined ){
			return;
		}
		else{
			const target = world.getEntity(player.getDynamicProperty(`zex:lockon`))
			const Pi = Vector2Add(target.location,{x:0,y:1,z:0});
			const d = getVector3E(Vector2Sub(P0,Pi));

			const abs_v = 4;
			missile.clearVelocity();
			missile.applyImpulse( { 
				x: d.x * abs_v,
				y: d.y * abs_v,
				z: d.z * abs_v
			} )
		}
	}
	else if( e.id == "zex:slashdim" ){

			const fire = e.sourceEntity;
			const user = world.getEntity(`${fire.getDynamicProperty(`zex:owner`)}`)
			const blade = user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
			const bladeItemEnch = blade.getItem().getComponent(ItemComponentTypes.Enchantable);//({location:user.location,maxDistance:1.5,closest:1,excludeNames:[ user.nameTag ] });
			const victims = fire.dimension.getEntities({location:fire.location,maxDistance:8,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
			if( victims.length > 0 ){
				for( let i = 0; i < victims.length; i++ ){
					if( victims[i].nameTag != user.nameTag ){
						applyBladeDamage( user,victims[i],3 );
						victims[i].applyKnockback({ x:0,z:0 },0);
						world.scoreboard.getObjective(`blade`).addScore(user,4);
						if( bladeItemEnch.hasEnchantment("minecraft:fire_aspect") ){
							victims[i].setOnFire(5);
						}
					}
				}
			}
			const victims2 = fire.dimension.getEntities({location:fire.location,maxDistance:8,minDistance:2,excludeTypes:bladeImmuneEntities,excludeNames:[ user.nameTag ] });
			if( victims2.length > 0 ){
				for( let i = 0; i < victims2.length; i++ ){
					if( victims2[i].nameTag != user.nameTag ){
						const P0 = fire.location;
						const Pi = victims2[i].location;
						let abs_v = DistanceVector3(Pi,P0);
						//print(`${abs_v}`);
						if( abs_v < 0 ){ abs_v = 0; }
						const d = getVector3E(Vector2Sub(Pi,P0));
						victims2[i].applyKnockback({ x:abs_v*d.x,z:abs_v*d.z },0);
						try{
						}catch{ print(`error`) }
					}
				}
			}

	}
	else if( e.id == "zex:printlevel" ){
		const player = e.sourceEntity;
		let score = world.scoreboard.getObjective(`blade`).getScore(player);
		let r = Math.floor(score / 32);
		if(score < 0){ 
			world.scoreboard.getObjective(`blade`).setScore(player,0);
			score = 0;
		 }
		else if(score > 224){ 
			world.scoreboard.getObjective(`blade`).setScore(player,224);
			score = 224;
		}
		let bar = score % 32;
		//S,SS,SSS mode
		if( score >= 224 ){
			bar = 32
		}

		//type 00, 01, 02, ...
		if( bar < 10 ){
			bar = `0${bar}`
		}
		//prevent over 33 
		else if( bar > 32 ){
			bar = `32`;
		}

		//prevent over 6 
		if( r > 6 ){
			r = 6;
		}
		player.runCommand(`title @s actionbar §rzex.blade.${Rank[r]}${bar}`)
	}
})

system.runInterval( () => {
	for( const user of world.getAllPlayers() ){
		const blade = user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand);
		if( !user.getComponent(EntityComponentTypes.Equippable).getEquipmentSlot(EquipmentSlot.Mainhand).hasItem() || !blade.typeId.includes(`blade:`) ){
			if( user.getDynamicProperty(`dummy_entity`) != undefined ){
				const dummyEntity = world.getEntity(user.getDynamicProperty(`dummy_entity`));
				user.setDynamicProperty(`dummy_entity`,undefined);
				dummyEntity.remove();
			}
			continue
		}

		if( world.scoreboard.getObjective(`usetime`).getScore(user) > 9 ){
			if( world.scoreboard.getObjective(`usetime`).getScore(user) == 10 ){ user.playSound(`mob.blaze.shoot`) }
			user.dimension.spawnParticle(`zex:blade_sa_particle`,user.location);
		}


		//Dummy Entity
		if( user.getBlockFromViewDirection({ maxDistance:6 }) != undefined ){
			if( user.getDynamicProperty(`dummy_entity`) != undefined ){
				const dummyEntity = world.getEntity(user.getDynamicProperty(`dummy_entity`));
				user.setDynamicProperty(`dummy_entity`,undefined);
				dummyEntity.remove();
			}
		}
		else if( user.getDynamicProperty(`dummy_entity`) == undefined ){
			const dummyEntity = user.dimension.spawnEntity(`zex:dummy_entity`,user.location);
			dummyEntity.addEffect(`invisibility`,19999999,{ showParticles:false });
			user.setDynamicProperty(`dummy_entity`,dummyEntity.id);
		}
		else{
			const dummyEntity = world.getEntity(user.getDynamicProperty(`dummy_entity`));
			dummyEntity.teleport(user.location);
		}


		if( blade.getDynamicProperty("killCount") == undefined  ){
			bladeInstant( user,blade );
		}
		const comboSocre = world.scoreboard.getObjective(`combocool`).getScore(user);
		const xp = user.getTotalXp()
		if( comboSocre == 0 && xp > user.getDynamicProperty("userXp") ){
			bladeSoulcal( user,blade );
		}
		if( user.isSprinting && user.isOnGround ){
			if( !user.hasTag(`sprint`) ){
				user.addTag(`sprint`);
				let abs_v = 4;
				let d = user.getViewDirection();
				user.applyKnockback({ x:abs_v*d.x,z:abs_v*d.z },0);
				//user.addEffect(`hunger`,20,{ amplifier:20 });
				user.dimension.playSound(`mob.shulker.teleport`,user.location,{ pitch:1.2, volume:3 });
			}
		}
		if( user.isSneaking ){
			if( user.isOnGround ){
				if( user.hasTag(`fastSneak`) ){
					world.scoreboard.getObjective(`blade`).addScore( user, -16 );
					world.scoreboard.getObjective(`sneaking`).setScore(user,0);
					user.removeTag(`fastSneak`);
				}
				world.scoreboard.getObjective(`sneaking`).addScore(user,1);
				const sneak = world.scoreboard.getObjective(`sneaking`).getScore(user);
				if( 3 > sneak && user.hasTag(`bladeunused`) ){
					world.scoreboard.getObjective(`printlevel`).setScore(user,100);
				}
			}
			if( user.getDynamicProperty(`zex:lockon`) == undefined ){
				const lockonTarget = findTargetInCone(user,{excludeTypes:bladeImmuneEntities,location:user.location,maxDistance:32,excludeNames:[`${user.nameTag}`]},{ location:user.location,maxDistance:32,scoreOptions:[ { objective:`bladesword`,minScore:0 } ] });
				if( lockonTarget ){
					user.setDynamicProperty(`zex:lockon`,lockonTarget.id);
				}
			}
			else{
				let lockonTarget = world.getEntity(user.getDynamicProperty(`zex:lockon`));
				if( !lockonTarget ){
					user.setDynamicProperty(`zex:lockon`,undefined);
				}
				user.spawnParticle(`zex:sblockon_particle`,Vector3Add(lockonTarget.location,{ x:0,y:1,z:0 }));
			}
			//const lockonTarget = findTargetInCone(user,{excludeTypes:bladeImmuneEntities})
		}
		if( !user.isSneaking && world.scoreboard.getObjective(`sneaking`).getScore(user) != 0 ){
			if( world.scoreboard.getObjective(`sneaking`).getScore(user) <= 10 ){
				user.addTag(`fastSneak`);
				world.scoreboard.getObjective(`sneaking`).addScore(user,-1);
			}
			else{
				world.scoreboard.getObjective(`sneaking`).setScore(user,0);
			}

			user.setDynamicProperty(`zex:lockon`,undefined);
		}
		if( user.hasTag(`fastSneak`) && world.scoreboard.getObjective(`sneaking`).getScore(user) == 0 ){
			user.removeTag(`fastSneak`);
		}
		if( !user.isSprinting ){
			user.removeTag(`sprint`);
		}
		if( user.isOnGround ){
			const Ascore = world.scoreboard.getObjective(`aircomboA`).getScore(user);
			if( Ascore > 0 ){
				world.scoreboard.getObjective(`aircomboA`).setScore(user,0);
				world.scoreboard.getObjective(`combocool`).setScore(user,-99);
			}
			if( user.hasTag(`jumped`) ){
				user.removeTag(`jumped`);
			}
		}
		else if( !user.isOnGround ){
			const Gscore = world.scoreboard.getObjective(`groundcomboA`).getScore(user);
			if( Gscore > 0 ){
				world.scoreboard.getObjective(`groundcomboA`).setScore(user,0);
				world.scoreboard.getObjective(`combocool`).setScore(user,-99);
			}
			if( user.isJumping && user.getVelocity().y < 0 ){
				const victims = user.dimension.getEntities({location:user.location,maxDistance:1.5,closest:1,excludeTypes:bladeNoEnemyStepEntities, excludeNames:[ user.nameTag ] });
				if( victims.length > 0 ){
					//print(`${victims[0].typeId}`)
					user.applyKnockback({ x:0,z:0 },1);
					user.addTag(`jumped`);
					user.dimension.spawnParticle(`minecraft:large_explosion`,Vector3Add(victims[0].location,{ x:0,y:1,z:0 }));
					applyBladeDamage( user, victims[0],3 );
					user.addEffect(`resistance`,30,{ amplifier:20 });
				}
				else if( !user.hasTag(`jumped`) && user.isSneaking ){
					user.applyKnockback({ x:0,z:0 },-(user.getVelocity().y)+0.5);
					//print(`j2`);
					//user.addEffect(`levitation`,2,{ amplifier:60 });
					user.addTag(`jumped`);
					user.addEffect(`resistance`,30,{ amplifier:20 });
					user.dimension.playSound(`mob.shulker.teleport`,user.location,{ pitch:1.2, volume:3 });
				}
			}
		}
	}
},1 )