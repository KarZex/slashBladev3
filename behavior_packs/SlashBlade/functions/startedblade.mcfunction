scoreboard objectives add blade dummy
scoreboard objectives add bladec dummy
scoreboard objectives add printlevel dummy
scoreboard objectives add around dummy

scoreboard objectives add wood dummy

scoreboard objectives add sneaking dummy
scoreboard objectives add whitea dummy
scoreboard objectives add slashbladea dummy
scoreboard objectives add tukumoa dummy
scoreboard objectives add muramasaa dummy

scoreboard objectives add rep dummy

scoreboard objectives add cool dummy

scoreboard objectives add coolw dummy

scoreboard objectives add sa dummy
scoreboard objectives add meleeup dummy

scoreboard objectives add combotype dummy
scoreboard objectives add combocool dummy

scoreboard objectives add groundcomboA dummy
scoreboard objectives add aircomboA dummy
scoreboard objectives add bladecool dummy

scoreboard objectives add bladesword dummy
scoreboard objectives add attacktype dummy
scoreboard objectives add usetime dummy
scoreboard objectives add bladeOff dummy
#sneaking
execute as @a[tag=!startedbladeV6] run scoreboard players set @s blade 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s around 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s bladec 10
execute as @a[tag=!startedbladeV6] run scoreboard players set @s printlevel 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s sa 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s meleeup 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s cool 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s coolw 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s wood 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s rep 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s bladecool 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s sneaking 0

execute as @a[tag=!startedbladeV6] run scoreboard players set @s combotype 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s combocool 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s groundcomboA 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s groundcomboC 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s aircomboA 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s groundcomboA 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s attacktype 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s usetime 0
execute as @a[tag=!startedbladeV6] run scoreboard players set @s bladeOff 0
tag @a[tag=!startedbladeV6] add startedbladeV6 