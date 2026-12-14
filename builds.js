// 八个常规槽按从左到右、从上到下的顺序排列。使用市场 slug 直接关联 MOD 订单。
const sets = {
  power:'blind_rage transient_fortitude intensify augur_secrets primed_continuity primed_flow stretch adaptation',
  duration:'narrow_minded primed_continuity augur_message streamline primed_flow intensify stretch adaptation',
  radius:'overextended stretch augur_reach primed_continuity primed_flow streamline intensify rolling_guard',
  rifle:'galvanized_chamber critical_delay vital_sense hunter_munitions malignant_force rime_rounds vile_acceleration serration',
  pistol:'galvanized_diffusion galvanized_shot primed_pistol_gambit primed_target_cracker lethal_torrent pistol_pestilence frostbite primed_heated_charge',
  shotgun:'galvanized_hell galvanized_savvy critical_deceleration primed_ravage toxic_barrage frigid_blast shotgun_barrage hunter_munitions',
  melee:'condition_overload blood_rush weeping_wounds organ_shatter primed_reach berserker_fury virulent_scourge vicious_frost',
  throw:'primed_pressure_point galvanized_steel organ_shatter corrupt_charge killing_blow volatile_quick_return gladiator_might power_throw'
}
// Selected WFSim references, 2026-12-14. Frame loadouts are local suggestions.
const builds=[
{"id":"wisp_prime","key":"wisp","alias":"花甲 花妈 幽魂","title":"Wisp Prime","english":"Wisp Prime","theme":"储能池 · 强度与回能","tags":["战甲参考","储能池"],"category":0,"slots":["blind_rage","transient_fortitude","intensify","augur_secrets","energy_nexus","primed_flow","stretch","fused_reservoir"],"note":"WFSim 基础面板 · 生命 370 · 护盾 370\n技能　Reservoirs, Wil O Wisp, Breach Surge, Sol Gate\n本站按技能方向搭配，WFSim 未提供战甲排名。用融合储能池一次放出三种花。蜕化·升腾叠满后在新位置重放，刷新增益强度。防御清怪时可单放生命和急速，避免电花控住远处的敌人。","extra":["molt_augmented","arcane_energize"],"support":"growing_power","special":"power_drift","group":"warframes","type":"Warframe","sim":"wisp_prime","route":"Wisp_Prime"},
{"id":"torid","key":"torid","alias":"托里德 毒榴弹 毒瘤","title":"托里德","english":"Torid","theme":"灵化循环 · WFSim #2","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","thermite_rounds","high_voltage","galvanized_chamber","galvanized_scope","hammer_shot","vile_acceleration","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 2 名 · 测量者 1eef3862924a · 2026-12-02T14:20Z\n进化　torid evo1 incarnon form / torid final fusillade / torid swift deliverance / torid survivors edge\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_deadhead"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Launcher","sim":"torid","route":"Torid","rank":2,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":0,"v":185.6},{"i":1,"v":148.5},{"i":33,"v":111.4},{"i":13,"v":-40.5}]}},
{"id":"mesa_prime","key":"mesa","alias":"女枪 枪妹","title":"Mesa Prime","english":"Mesa Prime","theme":"和平使者 · 持续输出","tags":["战甲参考","和平使者"],"category":0,"slots":["narrow_minded","primed_continuity","fleeting_expertise","streamline","primed_flow","transient_fortitude","precision_intensify","adaptation"],"note":"WFSim 基础面板 · 生命 500 · 护盾 280\n技能　Ballistic Battery, Shooting Gallery, Shatter Shield, Peacemaker\n本站按技能方向搭配，WFSim 未提供战甲排名。弹指瞬技先用 4 级，结合简化和持续时间控制四技能耗能。保持三技能减伤，瞄准圈收窄后重新开启四技能。监察者手枪需要单独配卡。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"mesa_prime","route":"Mesa_Prime"},
{"id":"glaive_prime","key":"glaive","alias":"战刃P 飞盘 飞饼","title":"战刃 Prime","english":"Glaive Prime","theme":"蓄力引爆 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":3,"slots":["shocking_touch","voltaic_strike","primed_pressure_point","galvanized_elementalist","galvanized_reflex","galvanized_steel","amalgam_organ_shatter","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 0fa4a6ce7e38 · 2026-11-08T06:33Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。\n来源未列架势，保留空槽。","extra":["melee_influence"],"support":"","special":"masters_edge","group":"Melee","type":"Glaive","sim":"glaive_prime","route":"Glaive_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":0,"v":222.8},{"i":1,"v":111.4},{"i":5,"v":111.4},{"i":24,"v":-97.2}]}},
{"id":"volt_prime","key":"volt","alias":"电男 伏特","title":"Volt Prime","english":"Volt Prime","theme":"放电 · 范围回盾","tags":["战甲参考","放电"],"category":0,"slots":["overextended","archon_stretch","augur_reach","primed_continuity","primed_flow","capacitance","transient_fortitude","rolling_guard"],"note":"WFSim 基础面板 · 生命 370 · 护盾 555\n技能　Shock, Speed, Electric Shield, Discharge\n本站按技能方向搭配，WFSim 未提供战甲排名。在人群密集处释放四技能，电容把伤害转为护盾。过度延展可以降级以平衡强度，能量紧张可换回简化。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"volt_prime","route":"Volt_Prime"},
{"id":"nataruk","key":"nataruk","alias":"太始弓 新战弓","title":"太始弓","english":"Nataruk","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["malignant_force","rime_rounds","hellfire","galvanized_chamber","heavy_caliber","galvanized_aptitude","galvanized_scope","vital_sense"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 84dd66d22de7 · 2026-11-14T13:16Z","extra":["primary_deadhead"],"support":"","special":"eagle_eye","group":"Primary","type":"Bow","sim":"nataruk_perfect","route":"Nataruk","rank":1},
{"id":"laetum","key":"laetum","alias":"奏凯 天使手枪","title":"奏凯","english":"Laetum","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":2,"slots":["jolt","own_riven","galvanized_diffusion","galvanized_shot","lethal_torrent","anemic_agility","accelerated_isotope","magnetic_might"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 9e4647c46c76 · 2026-11-04T15:15Z\n进化　laetum evo1 incarnon form / laetum rapid wrath / laetum lethal rearmament / laetum elemental excess / laetum devouring attrition\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["secondary_irradiate"],"support":"","special":"primed_steady_hands","group":"Secondary","type":"Pistol","sim":"laetum","route":"Laetum","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":2,"v":148.1},{"i":7,"v":111.4},{"i":33,"v":111.4},{"i":0,"v":-121.5}]}},
{"id":"saryn_prime","key":"saryn","alias":"毒妈 毒女","title":"Saryn Prime","english":"Saryn Prime","theme":"孢子 · 扩散续航","tags":["战甲参考","孢子"],"category":0,"slots":["overextended","stretch","augur_reach","primed_continuity","primed_flow","equilibrium","transient_fortitude","rolling_guard"],"note":"WFSim 基础面板 · 生命 465 · 护盾 370\n技能　Spores, Molt, Toxic Lash, Miasma\n本站按技能方向搭配，WFSim 未提供战甲排名。先挂孢子，再开毒性鞭笞攻击带孢子的敌人。用蜕化再生回复，敌人稀疏时注意补种。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"saryn_prime","route":"Saryn_Prime"},
{"id":"revenant_prime","key":"revenant","alias":"夜灵甲 吸血鬼","title":"Revenant Prime","english":"Revenant Prime","theme":"催眠护盾 · 团队支援","tags":["战甲参考","催眠护盾"],"category":0,"slots":["blind_rage","transient_fortitude","intensify","augur_secrets","primed_continuity","energy_nexus","mesmer_shield","rolling_guard"],"note":"WFSim 基础面板 · 生命 370 · 护盾 925\n技能　Enthrall, Mesmer Skin, Reave, Danse Macabre\n本站按技能方向搭配，WFSim 未提供战甲排名。二技能按强度提供抵挡次数，催眠护盾可惠及范围内队友。观察剩余层数，用翻滚防护覆盖重施动作。","extra":["molt_augmented","arcane_energize"],"support":"growing_power","special":"power_drift","group":"warframes","type":"Warframe","sim":"revenant_prime","route":"Revenant_Prime"},
{"id":"acceltra_prime","key":"acceltra","alias":"迅发电浆炮 高斯枪","title":"迅发电浆炮 Prime","english":"Acceltra Prime","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","malignant_force","galvanized_chamber","galvanized_aptitude","galvanized_scope","vile_acceleration","magnetic_capacity","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 0ae1bf8edb0f · 2026-11-06T08:06Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_compression"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Rifle","sim":"acceltra_prime","route":"Acceltra_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":43,"v":111.4},{"i":1,"v":148.5},{"i":3,"v":204.2},{"i":17,"v":-48.6}]}},
{"id":"nikana_prime","key":"nikana","alias":"侍刃P 太刀","title":"侍刃 Prime","english":"Nikana Prime","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":3,"slots":["own_riven","blood_rush","primed_pressure_point","primed_reach","galvanized_elementalist","galvanized_steel","gladiator_might","weeping_wounds"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 d1db2cced411 · 2026-10-30T14:17Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["melee_influence"],"support":"blind_justice","special":"dreamers_wrath","group":"Melee","type":"Nikana","sim":"nikana_prime","route":"Nikana_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":4,"v":67.9},{"i":10,"v":111.4},{"i":33,"v":111.4},{"i":24,"v":-97.2}]}},
{"id":"epitaph_prime","key":"epitaph","alias":"葬铭P","title":"葬铭 Prime","english":"Epitaph Prime","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":2,"slots":["primed_convulsion","pistol_pestilence","galvanized_diffusion","primed_target_cracker","galvanized_crosshairs","galvanized_shot","lethal_torrent","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 95e3884615ee · 2026-11-24T04:02Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["secondary_deadhead"],"support":"","special":"primed_steady_hands","group":"Secondary","type":"Pistol","sim":"epitaph_prime","route":"Epitaph_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":3,"v":271.8},{"i":4,"v":92.4},{"i":2,"v":148.1},{"i":17,"v":-64.9}]}},
{"id":"gauss_prime","key":"gauss","alias":"高斯 跑男","title":"Gauss Prime","english":"Gauss Prime","theme":"赤限 · 持续加速","tags":["战甲参考","赤限"],"category":0,"slots":["narrow_minded","primed_continuity","augur_message","streamline","primed_flow","energy_nexus","stretch","primed_redirection"],"note":"WFSim 基础面板 · 生命 370 · 护盾 650\n技能　Mach Rush, Kinetic Plating, Thermal Sunder, Redline\n本站按技能方向搭配，WFSim 未提供战甲排名。保持赤限与动能镀层，移动并用一技能充能。这套牺牲部分范围，侧重武器攻速与射速增益。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"rush","group":"warframes","type":"Warframe","sim":"gauss_prime","route":"Gauss_Prime"},
{"id":"cedo_prime","key":"cedo","alias":"塞多P","title":"塞多 Prime","english":"Cedo Prime","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_charged_shell","own_riven","galvanized_hell","primed_ravage","galvanized_savvy","repeater_clip","vigilante_offense","magnetic_strafe"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 d8f6b75fea1b · 2026-11-24T13:13Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_crux"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Shotgun","sim":"cedo_prime","route":"Cedo_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":0,"v":111.4},{"i":7,"v":111.4},{"i":33,"v":111.4},{"i":17,"v":-34}]}},
{"id":"xoris","key":"xoris","alias":"驱魔 盘子","title":"驱魔之刃","english":"Xoris","theme":"蓄力引爆 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":3,"slots":["virulent_scourge","own_riven","sacrificial_steel","galvanized_reflex","amalgam_organ_shatter","killing_blow","melee_elementalist","volatile_quick_return"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 fea0359845b9 · 2026-12-06T15:16Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["melee_influence"],"support":"astral_twilight","special":"whirlwind","group":"Melee","type":"Glaive","sim":"xoris","route":"Xoris","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":0,"v":222.8},{"i":10,"v":111.4},{"i":3,"v":203.8},{"i":25,"v":-97}]}},
{"id":"ocucor","key":"ocucor","alias":"视触 触手枪","title":"视使之触","english":"Ocucor","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":2,"slots":["primed_convulsion","pistol_pestilence","primed_heated_charge","galvanized_diffusion","pistol_elementalist","magnetic_might","sentient_surge","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 7283adfffb86 · 2026-12-08T21:51Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。\n来源未列特殊功能卡，保留空槽。","extra":["secondary_irradiate"],"support":"","special":"","group":"Secondary","type":"Pistol","sim":"ocucor","route":"Ocucor","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":3,"v":271.8},{"i":2,"v":148.1},{"i":33,"v":111.4},{"i":17,"v":-64.9}]}},
{"id":"khora_prime","key":"khora","alias":"猫甲 鞭子","title":"Khora Prime","english":"Khora Prime","theme":"穹顶 · 范围牵制","tags":["战甲参考","穹顶"],"category":0,"slots":["overextended","stretch","augur_reach","primed_continuity","streamline","pilfering_strangledome","equilibrium","rolling_guard"],"note":"WFSim 基础面板 · 生命 465 · 护盾 465\n技能　Whipclaw, Ensnare, Venari, Strangledome\n本站按技能方向搭配，WFSim 未提供战甲排名。在通道交会处放穹顶，优先击杀被网住的敌人触发额外掉落。均衡点利用生命球补充能量，鞭击需要独立配置。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"coaction_drift","group":"warframes","type":"Warframe","sim":"khora_prime","route":"Khora_Prime"},
{"id":"burston_prime","key":"burston","alias":"伯斯顿P","title":"伯斯顿 Prime","english":"Burston Prime","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","malignant_force","galvanized_chamber","primed_shred","galvanized_scope","vile_acceleration","vital_sense","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 8ce96e275dc2 · 2026-11-16T07:42Z\n进化　burston prime evo1 incarnon form / burston prime fortress salvo / burston prime extended volley / burston prime absolute valor\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。\n来源未列特殊功能卡，保留空槽。","extra":["primary_deadhead"],"support":"","special":"","group":"Primary","type":"Rifle","sim":"burston_prime","route":"Burston_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":1,"v":148.5},{"i":3,"v":204.2},{"i":35,"v":278.4},{"i":6,"v":-94.5}]}},
{"id":"praedos","key":"praedos","alias":"双拐","title":"双雄","english":"Praedos","theme":"格挡连击 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":3,"slots":["voltaic_strike","blood_rush","primed_pressure_point","primed_reach","galvanized_elementalist","galvanized_steel","weeping_wounds","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 d8f6b75fea1b · 2026-11-24T15:54Z\n进化　praedos evo1 incarnon form / praedos drifting grace / praedos adept reflexes / praedos swift transmute / praedos universal readiness\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["melee_influence"],"support":"sovereign_outcast","special":"disciplines_merit","group":"Melee","type":"Tonfa","sim":"praedos","route":"Praedos","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":4,"v":67.9},{"i":45,"v":111.4},{"i":18,"v":2.4},{"i":31,"v":-118.5}]}},
{"id":"dual_toxocyst","key":"dual_toxocyst","alias":"毒双枪","title":"毒囊双枪","english":"Dual Toxocyst","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":2,"slots":["primed_convulsion","galvanized_diffusion","primed_target_cracker","galvanized_crosshairs","galvanized_shot","lethal_torrent","anemic_agility","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 69219ccb033d · 2026-11-07T17:10Z\n进化　dual toxocyst evo1 incarnon form / dual toxocyst fevered frenzy / dual toxocyst ready retaliation / dual toxocyst commodores fortune\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["secondary_deadhead"],"support":"","special":"eject_magazine","group":"Secondary","type":"Dual Pistols","sim":"dual_toxocyst","route":"Dual_Toxocyst","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":2,"v":148.1},{"i":15,"v":3.3},{"i":33,"v":111.4},{"i":17,"v":-64.9}]}},
{"id":"frost_prime","key":"frost","alias":"冰男","title":"Frost Prime","english":"Frost Prime","theme":"雪崩 · 范围控制","tags":["战甲参考","雪崩"],"category":0,"slots":["streamline","transient_fortitude","intensify","augur_reach","primed_continuity","primed_flow","stretch","adaptation"],"note":"WFSim 基础面板 · 生命 370 · 护盾 650\n技能　Freeze, Ice Wave, Snow Globe, Avalanche\n本站按技能方向搭配，WFSim 未提供战甲排名。以护甲和强度提升护罩耐久，在防御目标附近重复施放巩固护罩。四技能冻结外围敌人。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"frost_prime","route":"Frost_Prime"},
{"id":"phenmor","key":"phenmor","alias":"凤殁 天使步枪","title":"凤殁","english":"Phenmor","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","malignant_force","galvanized_chamber","primed_shred","galvanized_aptitude","vile_acceleration","magnetic_capacity","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 14c617506965 · 2026-10-26T15:21Z\n进化　phenmor evo1 incarnon form / phenmor rapid wrath / phenmor executioners fortune / phenmor elemental excess / phenmor devouring attrition\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_deadhead"],"support":"","special":"primed_stabilizer","group":"Primary","type":"Rifle","sim":"phenmor","route":"Phenmor","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":43,"v":111.4},{"i":4,"v":74.3},{"i":2,"v":111.4},{"i":0,"v":-121.5}]}},
{"id":"redeemer_prime","key":"redeemer","alias":"救赎者P 枪刃","title":"救赎者 Prime","english":"Redeemer Prime","theme":"格挡连击 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":3,"slots":["primed_fever_strike","own_riven","condition_overload","galvanized_steel","berserker_fury","quickening","weeping_wounds","magnetic_rush"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 687fcd195da2 · 2026-11-12T18:12Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["melee_exposure"],"support":"high_noon","special":"dreamers_wrath","group":"Melee","type":"Gunblade","sim":"redeemer_prime","route":"Redeemer_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":8,"v":111.4},{"i":0,"v":222.8},{"i":1,"v":111.4},{"i":24,"v":-97.2}]}},
{"id":"lex_prime","key":"lex","alias":"雷克斯P","title":"雷克斯 Prime","english":"Lex Prime","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":2,"slots":["primed_heated_charge","galvanized_diffusion","primed_target_cracker","galvanized_crosshairs","galvanized_shot","lethal_torrent","magnetic_might","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 95e3884615ee · 2026-11-24T01:55Z\n进化　lex prime evo1 incarnon form / lex prime hoplite virtue / lex prime extended volley / lex prime critical parallel\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。\n来源未列特殊功能卡，保留空槽。","extra":["secondary_deadhead"],"support":"","special":"","group":"Secondary","type":"Pistol","sim":"lex_prime","route":"Lex_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":3,"v":271.8},{"i":4,"v":92.4},{"i":33,"v":111.4},{"i":17,"v":-64.9}]}},
{"id":"mag_prime","key":"mag","alias":"磁妹 磁力","title":"Mag Prime","english":"Mag Prime","theme":"磁吸 · 能量循环","tags":["战甲参考","磁吸"],"category":0,"slots":["transient_fortitude","stretch","augur_reach","primed_continuity","primed_flow","equilibrium","intensify","rolling_guard"],"note":"WFSim 基础面板 · 生命 370 · 护盾 555\n技能　Pull, Magnetize, Polarize, Crush\n本站按技能方向搭配，WFSim 未提供战甲排名。磁吸优先锁定高威胁敌人，向磁场内发射可穿透的投射物。护盾耗尽时翻滚并用技能回盾。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"mag_prime","route":"Mag_Prime"},
{"id":"felarx","key":"felarx","alias":"逐枭 天使霰弹","title":"逐枭","english":"Felarx","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_charged_shell","toxic_barrage","galvanized_hell","galvanized_savvy","primed_ammo_stock","primed_tactical_pump","magnetic_strafe","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 f779818315da · 2026-11-24T12:11Z\n进化　felarx evo1 incarnon form / felarx attuned accuracy / felarx mounting momentum / felarx racking wrath / felarx devastating attrition\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_crux"],"support":"","special":"galvanized_acceleration","group":"Primary","type":"Shotgun","sim":"felarx","route":"Felarx","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":3,"v":203.8},{"i":2,"v":148.1},{"i":33,"v":111.4},{"i":0,"v":-89.1}]}},
{"id":"wukong_prime","key":"wukong","alias":"猴子 悟空","title":"Wukong Prime","english":"Wukong Prime","theme":"筋斗云 · 长距离移动","tags":["战甲参考","筋斗云"],"category":0,"slots":["narrow_minded","primed_continuity","augur_message","streamline","primed_flow","energy_nexus","stretch","rolling_guard"],"note":"WFSim 基础面板 · 生命 555 · 护盾 445\n技能　Celestial Twin, Cloud Walker, Defy, Primal Fury\n本站按技能方向搭配，WFSim 未提供战甲排名。持续时间延长筋斗云，简化降低重复施放负担。接近控制台提前落地，使用翻滚防护覆盖出云空档。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"rush","group":"warframes","type":"Warframe","sim":"wukong_prime","route":"Wukong_Prime"},
{"id":"kuva_bramma","key":"kuva_bramma","alias":"赤毒弓 布拉玛","title":"赤毒·布拉玛","english":"Kuva Bramma","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","galvanized_chamber","heavy_caliber","galvanized_scope","bladed_rounds","vile_acceleration","vital_sense","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 14c617506965 · 2026-10-26T16:23Z\n加成　toxin\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_compression"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Bow","sim":"kuva_bramma","route":"Kuva_Bramma","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":32,"v":55.7},{"i":3,"v":204.2},{"i":2,"v":111.4},{"i":11,"v":-40.5}]}},
{"id":"nova_prime","key":"nova","alias":"诺娃 加速娃","title":"Nova Prime","english":"Nova Prime","theme":"分子裂变 · 持续覆盖","tags":["战甲参考","分子裂变"],"category":0,"slots":["narrow_minded","primed_continuity","augur_message","streamline","energy_nexus","transient_fortitude","stretch","molecular_fission"],"note":"WFSim 基础面板 · 生命 370 · 护盾 370\n技能　Null Star, Antimatter Drop, Wormhole, Molecular Prime\n本站按技能方向搭配，WFSim 未提供战甲排名。用分子填充覆盖敌人，击杀受影响目标为湮灭球恢复粒子。靠持续时间扩大波及区域。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"nova_prime","route":"Nova_Prime"},
{"id":"rubico_prime","key":"rubico","alias":"绝路P","title":"绝路 Prime","english":"Rubico Prime","theme":"常规 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","malignant_force","hellfire","primary_acuity","galvanized_aptitude","semi_rifle_cannonade","vital_sense","magnetic_capacity"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 95e3884615ee · 2026-11-23T18:05Z","extra":["primary_crux"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Sniper","sim":"rubico_prime","route":"Rubico_Prime","rank":1},
{"id":"mirage_prime","key":"mirage","alias":"小丑","title":"Mirage Prime","english":"Mirage Prime","theme":"分身 · 长效增伤","tags":["战甲参考","分身"],"category":0,"slots":["blind_rage","transient_fortitude","intensify","augur_secrets","primed_continuity","energy_nexus","narrow_minded","adaptation"],"note":"WFSim 基础面板 · 生命 300 · 护盾 410\n技能　Hall Of Mirrors, Sleight Of Hand, Eclipse, Prism\n本站按技能方向搭配，WFSim 未提供战甲排名。先开一技能再用三技能输出模式。持续时间减少补技能次数，需要自保时切换三技能减伤。","extra":["molt_augmented","arcane_energize"],"support":"growing_power","special":"power_drift","group":"warframes","type":"Warframe","sim":"mirage_prime","route":"Mirage_Prime"},
{"id":"strun_prime","key":"strun","alias":"斯特朗P","title":"斯特朗 Prime","english":"Strun Prime","theme":"灵化循环 · WFSim #1","tags":["标准群体","Icebind 1000"],"category":1,"slots":["frigid_blast","toxic_barrage","primed_charged_shell","galvanized_hell","critical_deceleration","semi_shotgun_cannonade","shotgun_elementalist","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 1 名 · 测量者 e6129e60b34e · 2026-11-27T18:26Z\n进化　strun prime evo1 incarnon form / strun prime blazing barrel / strun prime rapid reinforcement / strun prime elemental balance\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_merciless"],"support":"","special":"galvanized_acceleration","group":"Primary","type":"Shotgun","sim":"strun_prime","route":"Strun_Prime","rank":1,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":43,"v":111.4},{"i":1,"v":111.4},{"i":2,"v":148.1},{"i":29,"v":-118.8}]}},
{"id":"rhino_prime","key":"rhino","alias":"牛甲 犀牛","title":"Rhino Prime","english":"Rhino Prime","theme":"铁甲 · 冲锋叠甲","tags":["战甲参考","铁甲"],"category":0,"slots":["blind_rage","transient_fortitude","intensify","steel_fiber","primed_continuity","equilibrium","stretch","ironclad_charge"],"note":"WFSim 基础面板 · 生命 370 · 护盾 555\n技能　Rhino Charge, Iron Skin, Roar, Rhino Stomp\n本站按技能方向搭配，WFSim 未提供战甲排名。先冲过密集敌人获取护甲加成，再开启钢化皮肤。进入战斗前给队友覆盖咆哮。","extra":["molt_augmented","arcane_energize"],"support":"growing_power","special":"power_drift","group":"warframes","type":"Warframe","sim":"rhino_prime","route":"Rhino_Prime"},
{"id":"titania_prime","key":"titania","alias":"蝶妹 蝴蝶","title":"Titania Prime","english":"Titania Prime","theme":"剃刀之翼 · 低耗飞行","tags":["战甲参考","剃刀之翼"],"category":0,"slots":["narrow_minded","primed_continuity","fleeting_expertise","streamline","primed_flow","precision_intensify","stretch","adaptation"],"note":"WFSim 基础面板 · 生命 465 · 护盾 370\n技能　Spellbind, Tribute, Lantern, Razorwing\n本站按技能方向搭配，WFSim 未提供战甲排名。弹指瞬技从 4 级开始试，保持四技能持续飞行。双枪单独配置，转角多的地图不必继续堆移速。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"aviator","group":"warframes","type":"Warframe","sim":"titania_prime","route":"Titania_Prime"},
{"id":"nekros_prime","key":"nekros","alias":"摸尸 死灵","title":"Nekros Prime","english":"Nekros Prime","theme":"亵渎 · 生命循环","tags":["战甲参考","亵渎"],"category":0,"slots":["overextended","stretch","augur_reach","health_conversion","equilibrium","adaptation","despoil","rolling_guard"],"note":"WFSim 基础面板 · 生命 370 · 护盾 555\n技能　Soul Punch, Terrify, Desecrate, Shadows Of The Dead\n本站按技能方向搭配，WFSim 未提供战甲排名。开启亵渎后用掠夺改为消耗生命，靠生命球、均衡点和生命转换维持续航。注意不要远离队伍。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"nekros_prime","route":"Nekros_Prime"},
{"id":"nezha_prime","key":"nezha","alias":"哪吒","title":"Nezha Prime","english":"Nezha Prime","theme":"混天绫 · 防护续航","tags":["战甲参考","混天绫"],"category":0,"slots":["streamline","transient_fortitude","intensify","steel_fiber","primed_continuity","equilibrium","stretch","adaptation"],"note":"WFSim 基础面板 · 生命 465 · 护盾 185\n技能　Fire Walker, Blazing Chakram, Warding Halo, Divine Spears\n本站按技能方向搭配，WFSim 未提供战甲排名。护身火绫开启时利用吸收期承伤，二技能标记优先目标，配合四技能控制群体。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"nezha_prime","route":"Nezha_Prime"},
{"id":"wisp_prime","key":"wisp","alias":"花甲 花妈 幽魂","title":"Wisp Prime","english":"Wisp Prime","theme":"裂口涌流 · 范围致盲","tags":["战甲参考","裂口涌流"],"category":0,"slots":["intensify","stretch","augur_reach","continuity","streamline","flow","augur_secrets","augur_message"],"note":"WFSim 基础面板 · 生命 370 · 护盾 370\n技能　Reservoirs, Wil O Wisp, Breach Surge, Sol Gate\n本站按技能方向搭配，WFSim 未提供战甲排名。以范围和持续强化裂口涌流的控制效果。","extra":[],"support":"growing_power","special":"power_drift","group":"warframes","type":"Warframe","sim":"wisp_prime","route":"Wisp_Prime"},
{"id":"torid","key":"torid","alias":"托里德 毒瘤","title":"托里德","english":"Torid","theme":"灵化循环 · WFSim #3","tags":["标准群体","Icebind 1000"],"category":1,"slots":["primed_cryo_rounds","thermite_rounds","high_voltage","galvanized_chamber","galvanized_scope","vile_acceleration","vital_sense","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 3 名 · 测量者 1eef3862924a · 2026-12-02T14:20Z\n进化　torid evo1 incarnon form / torid final fusillade / torid swift deliverance / torid survivors edge\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["primary_deadhead"],"support":"","special":"vigilante_supplies","group":"Primary","type":"Launcher","sim":"torid","route":"Torid","rank":3,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":1,"v":148.5},{"i":2,"v":111.4},{"i":33,"v":111.4},{"i":17,"v":-48.6}]}},
{"id":"volt_prime","key":"volt","alias":"电男 伏特","title":"Volt Prime","english":"Volt Prime","theme":"加速 · 小队机动","tags":["战甲参考","加速"],"category":0,"slots":["augur_message","transient_fortitude","intensify","augur_secrets","primed_continuity","energy_nexus","stretch","streamline"],"note":"WFSim 基础面板 · 生命 370 · 护盾 555\n技能　Shock, Speed, Electric Shield, Discharge\n本站按技能方向搭配，WFSim 未提供战甲排名。用二技能提升全队移动速度和近战攻速。保留延伸照顾队友，减少跑图过程中重复施法。","extra":["molt_augmented","arcane_energize"],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"volt_prime","route":"Volt_Prime"},
{"id":"mesa_prime","key":"mesa","alias":"女枪 枪妹","title":"Mesa Prime","english":"Mesa Prime","theme":"碎裂护盾 · 持续防护","tags":["战甲参考","碎裂护盾"],"category":0,"slots":["vitality","intensify","continuity","narrow_minded","streamline","stretch","augur_message","augur_secrets"],"note":"WFSim 基础面板 · 生命 500 · 护盾 280\n技能　Ballistic Battery, Shooting Gallery, Shatter Shield, Peacemaker\n本站按技能方向搭配，WFSim 未提供战甲排名。优先保持碎裂护盾，近战压力大时及时拉开距离。","extra":[],"support":"corrosive_projection","special":"power_drift","group":"warframes","type":"Warframe","sim":"mesa_prime","route":"Mesa_Prime"},
{"id":"dual_toxocyst","key":"dual_toxocyst","alias":"毒囊双枪 毒双枪","title":"毒囊双枪","english":"Dual Toxocyst","theme":"灵化循环 · WFSim #2","tags":["标准群体","Icebind 1000"],"category":2,"slots":["frostbite","seeker","galvanized_diffusion","primed_target_cracker","galvanized_crosshairs","galvanized_shot","lethal_torrent","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 2 名 · 测量者 7af94ffcb6fb · 2026-11-07T14:48Z\n进化　dual toxocyst evo1 incarnon form / dual toxocyst fevered frenzy / dual toxocyst ready retaliation / dual toxocyst commodores fortune\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。","extra":["secondary_deadhead"],"support":"","special":"primed_steady_hands","group":"Secondary","type":"Dual Pistols","sim":"dual_toxocyst","route":"Dual_Toxocyst","rank":2,"riven":{"mode":"3+1","pol":"madurai","lines":[{"i":43,"v":111.4},{"i":4,"v":92.4},{"i":2,"v":148.1},{"i":17,"v":-64.9}]}},
{"id":"akarius_prime","key":"akarius","alias":"阿利乌 阿利乌双枪P","title":"阿利乌双枪 Prime","english":"Akarius Prime","theme":"常规 · WFSim #3","tags":["标准群体","Icebind 1000"],"category":2,"slots":["frostbite","pistol_pestilence","scorch","primed_fulmination","galvanized_diffusion","primed_target_cracker","pistol_elementalist","own_riven"],"note":"WFSim · 标准群体 · 1000 级 Icebind · 50% 瞄准弱点 · 标准条件\n采集时第 3 名 · 测量者 1fe228ec26c5 · 2026-11-27T09:43Z\n紫卡按 WFSim 系数折算满级数值，极性暂按 Madurai。\n来源未列特殊功能卡，保留空槽。","extra":["secondary_enervate"],"support":"","special":"","group":"Secondary","type":"Dual Pistols","sim":"akarius_prime","route":"Akarius_Prime","rank":3,"riven":{"mode":"2+1","pol":"madurai","lines":[{"i":32,"v":73.5},{"i":3,"v":358.7},{"i":29,"v":-78.4}]}}
]
const curatedCount=builds.length
const noWikiArt=new Set(["air_martial","blazing_glory","cannonade","caustic_ammo_chain","caustic_furor","caustic_scope","caustic_trigger","caustic_ravage","caustic_edge","caustic_reach","death_sender","detonation_injector","elemental_focus","essence_siphon","evasive_recovery","exploitation","final_mercy","fizzbang_flourish","focus_fire","harrowed_hook","helminth_ferocity","kinbound_gunslinger","kinbound_hornet_strike","necramech_stamina","overkill","point_attraction","primed_blunderbuss","primed_charged_chamber","primed_electrified_barrel","primed_fast_deflection","primed_streamline","rakhalis_charge","redline_barrage","regenerating_vitality","resilient_focus","sampleantiqueupgrade","sensate_barrel","sensate_claws","sensate_edge","sensate_rounds","sensate_shell","sensate_shot","sensate_strike","sentient_training","soaring_truth","transmute_core","undying_rampage"])
// WFCD game export: matching standard rank and market name.
const modDB={
 "blind_rage": {
  "p": "madurai",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +99%，技能效率 −55%"
 },
 "transient_fortitude": {
  "p": "madurai",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +55%，技能持续时间 −27.5%"
 },
 "intensify": {
  "p": "madurai",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +30%"
 },
 "augur_secrets": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能强度 +24%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "primed_continuity": {
  "p": "madurai",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "技能持续时间 +55%"
 },
 "primed_flow": {
  "p": "naramon",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "能量上限 +185%"
 },
 "stretch": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "技能范围 +45%"
 },
 "fused_reservoir": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Wisp",
  "rarity": "Rare",
  "exilus": true,
  "desc": "增加第四种储能池，一次提供三种效果，额外消耗 200% 能量"
 },
 "molt_augmented": {
  "p": "",
  "cost": 0,
  "kind": "Warframe Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每次击杀增加 0.24% 技能强度，最多 250 层（+60%）。赋能复活次数 +1"
 },
 "arcane_energize": {
  "p": "",
  "cost": 0,
  "kind": "Warframe Arcane",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "拾取能量球时有 60% 几率为自己和 15 米内队友恢复 150 能量，冷却 15 秒。赋能复活次数 +1"
 },
 "galvanized_chamber": {
  "p": "madurai",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +80%。击杀后额外 +30%，持续 20 秒，最多 5 层"
 },
 "critical_delay": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +200%，射速 −20%（弓类射速惩罚加倍）"
 },
 "vital_sense": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击伤害 +120%"
 },
 "hunter_munitions": {
  "p": "madurai",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "暴击时有 30% 几率附加切割异常"
 },
 "primed_cryo_rounds": {
  "p": "vazarin",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "冰冻伤害 +165%"
 },
 "galvanized_aptitude": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 20 秒内，目标每有一种异常，直击伤害 +40%，最多 2 层"
 },
 "vile_acceleration": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +90%（弓类加倍），伤害 −15%"
 },
 "serration": {
  "p": "madurai",
  "cost": 14,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "伤害 +165%"
 },
 "primary_merciless": {
  "p": "",
  "cost": 0,
  "kind": "Primary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "击杀后伤害 +30%，持续 4 秒，最多 12 层。装填速度 +30%"
 },
 "narrow_minded": {
  "p": "vazarin",
  "cost": 16,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能持续时间 +99%，技能范围 −66%"
 },
 "fleeting_expertise": {
  "p": "naramon",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能效率 +60%，技能持续时间 −60%"
 },
 "streamline": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能效率 +30%"
 },
 "adaptation": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "受伤后对应伤害抗性 +10%，持续 20 秒，最多提升至 90%"
 },
 "primed_pressure_point": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "近战伤害 +165%"
 },
 "galvanized_steel": {
  "p": "madurai",
  "cost": 12,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +110%（重击加倍）。近战击杀后暴击伤害 +30%，持续 20 秒，最多 4 层"
 },
 "organ_shatter": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Common",
  "exilus": false,
  "desc": "暴击伤害 +90%"
 },
 "corrupt_charge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "初始连击 +30，连击持续时间 −50%"
 },
 "killing_blow": {
  "p": "madurai",
  "cost": 11,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "重击近战伤害 +120%，重击准备速度 +60%"
 },
 "volatile_quick_return": {
  "p": "naramon",
  "cost": 5,
  "kind": "Thrown Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "弹跳次数 −4，爆炸半径 +3 米。弹跳时必定爆炸，禁用穿透"
 },
 "gladiator_might": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "暴击伤害 +60%。套装每件随连击倍率增加 10% 暴击几率"
 },
 "power_throw": {
  "p": "madurai",
  "cost": 9,
  "kind": "Thrown Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "穿透 +2 米。连续投掷时投掷伤害 +100%，最多 3 层"
 },
 "overextended": {
  "p": "vazarin",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能范围 +90%，技能强度 −60%"
 },
 "augur_reach": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "技能范围 +30%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "capacitance": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Volt",
  "rarity": "Rare",
  "exilus": false,
  "desc": "放电造成伤害的 3% 转为护盾，由 Volt 和队友平分"
 },
 "rolling_guard": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "翻滚时清除异常并无敌 3 秒，冷却 7 秒"
 },
 "malignant_force": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "rime_rounds": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "speed_trigger": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "射速 +60%（弓类加倍）"
 },
 "galvanized_diffusion": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +110%。击杀后额外 +30%，持续 20 秒，最多 4 层"
 },
 "galvanized_shot": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 14 秒内，目标每有一种异常，直击伤害 +40%，最多 3 层"
 },
 "hornet_strike": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "伤害 +220%"
 },
 "anemic_agility": {
  "p": "naramon",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +90%，伤害 −15%"
 },
 "lethal_torrent": {
  "p": "madurai",
  "cost": 11,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "射速 +60%，多重射击 +60%"
 },
 "convulsion": {
  "p": "naramon",
  "cost": 11,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "primed_heated_charge": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "火焰伤害 +165%"
 },
 "pistol_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，装填速度 +60%"
 },
 "secondary_merciless": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "击杀后伤害 +30%，持续 4 秒，最多 12 层。装填速度 +30%"
 },
 "regenerative_molt": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Saryn",
  "rarity": "Rare",
  "exilus": false,
  "desc": "施放蜕化后每秒恢复 50 生命，持续 10 秒"
 },
 "mesmer_shield": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Revenant",
  "rarity": "Rare",
  "exilus": false,
  "desc": "催眠外表技能强度 +50%，为经验共享范围内的队友提供至多 5 层保护"
 },
 "primed_firestorm": {
  "p": "madurai",
  "cost": 16,
  "kind": "Rifle",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "爆炸范围 +44%"
 },
 "condition_overload": {
  "p": "madurai",
  "cost": 15,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "目标每有一种异常，近战伤害 +80%"
 },
 "blood_rush": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "连击倍率每提升一级，暴击几率 +40%"
 },
 "weeping_wounds": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "连击倍率每提升一级，触发几率 +40%"
 },
 "primed_reach": {
  "p": "madurai",
  "cost": 14,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "攻击范围 +3 米"
 },
 "berserker_fury": {
  "p": "madurai",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "近战击杀后攻击速度 +35%，持续 10 秒，最多 2 层"
 },
 "virulent_scourge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "vicious_frost": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "primed_fulmination": {
  "p": "madurai",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "爆炸范围 +44%"
 },
 "scorch": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "火焰伤害 +60%，触发几率 +60%"
 },
 "pistol_pestilence": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "frostbite": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "augur_message": {
  "p": "naramon",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "技能持续时间 +24%。预言套装每件可将施法耗能的 40% 转化为护盾"
 },
 "energy_nexus": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每秒恢复 3 能量"
 },
 "galvanized_hell": {
  "p": "madurai",
  "cost": 16,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +110%。击杀后额外 +30%，持续 20 秒，最多 4 层"
 },
 "galvanized_savvy": {
  "p": "vazarin",
  "cost": 12,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "触发几率 +80%。击杀后 20 秒内，目标每有一种异常，直击伤害 +40%，最多 2 层"
 },
 "critical_deceleration": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "暴击几率 +200%，射速 −20%"
 },
 "primed_ravage": {
  "p": "madurai",
  "cost": 14,
  "kind": "Shotgun",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击伤害 +110%"
 },
 "toxic_barrage": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "毒素伤害 +60%，触发几率 +60%"
 },
 "frigid_blast": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "冰冻伤害 +60%，触发几率 +60%"
 },
 "shotgun_barrage": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "射速 +90%"
 },
 "shocking_touch": {
  "p": "naramon",
  "cost": 11,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "primed_pistol_gambit": {
  "p": "madurai",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击几率 +187%"
 },
 "primed_target_cracker": {
  "p": "madurai",
  "cost": 14,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "暴击伤害 +110%"
 },
 "sentient_surge": {
  "p": "madurai",
  "cost": 7,
  "kind": "Ocucor",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每次击杀回填弹匣的 20%。每条活跃触须增加 60% 触发几率和暴击几率"
 },
 "cascadia_flare": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "造成火焰异常后伤害 +12%，持续 10 秒，最多 +480%"
 },
 "pilfering_strangledome": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Khora",
  "rarity": "Rare",
  "exilus": false,
  "desc": "被绞杀穹顶束缚的敌人有 65% 几率产生额外掉落"
 },
 "equilibrium": {
  "p": "naramon",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "拾取生命时额外获得其数值 110% 的能量，拾取能量时同样转换为生命"
 },
 "voltaic_strike": {
  "p": "madurai",
  "cost": 7,
  "kind": "Melee",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "secondary_deadhead": {
  "p": "",
  "cost": 0,
  "kind": "Secondary Arcane",
  "rarity": "Rare",
  "exilus": false,
  "desc": "弱点击杀后伤害 +120%，持续 24 秒，最多 3 层。爆头倍率 +30%，后坐力 −50%"
 },
 "steel_fiber": {
  "p": "vazarin",
  "cost": 14,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "护甲 +100%"
 },
 "rifle_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，穿透 +0.6 米"
 },
 "vigilante_armaments": {
  "p": "naramon",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Common",
  "exilus": false,
  "desc": "多重射击 +60%。套装每件提供 5% 几率提升主要武器暴击等级"
 },
 "high_voltage": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "hellfire": {
  "p": "naramon",
  "cost": 11,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "火焰伤害 +90%"
 },
 "primed_fever_strike": {
  "p": "naramon",
  "cost": 16,
  "kind": "Melee",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "毒素伤害 +165%"
 },
 "primed_point_blank": {
  "p": "madurai",
  "cost": 14,
  "kind": "Shotgun",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "伤害 +165%"
 },
 "shotgun_elementalist": {
  "p": "vazarin",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "异常状态伤害 +90%，弹匣容量 +60%"
 },
 "shell_shock": {
  "p": "madurai",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "电击伤害 +60%，触发几率 +60%"
 },
 "blaze": {
  "p": "madurai",
  "cost": 9,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": false,
  "desc": "伤害 +60%，火焰伤害 +60%"
 },
 "molecular_fission": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Nova",
  "rarity": "Rare",
  "exilus": false,
  "desc": "湮灭球命中会施加分子填充。被填充的敌人死亡时恢复 1 个粒子，满级必定额外恢复 1 个"
 },
 "split_chamber": {
  "p": "madurai",
  "cost": 15,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": false,
  "desc": "多重射击 +90%"
 },
 "point_strike": {
  "p": "madurai",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Common",
  "exilus": false,
  "desc": "暴击几率 +150%"
 },
 "stormbringer": {
  "p": "naramon",
  "cost": 11,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "电击伤害 +90%"
 },
 "ironclad_charge": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Rhino",
  "rarity": "Rare",
  "exilus": false,
  "desc": "犀牛冲锋每命中一个敌人，护甲 +50%，持续 10 秒"
 },
 "health_conversion": {
  "p": "vazarin",
  "cost": 15,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "每颗生命球增加 450 护甲，最多 3 层。受伤 3 秒后消耗 1 层"
 },
 "despoil": {
  "p": "zenurik",
  "cost": 9,
  "kind": "Nekros",
  "rarity": "Rare",
  "exilus": false,
  "desc": "亵渎不再耗能，改为每具尸体消耗 10 生命"
 },
 "vitality": {
  "p": "vazarin",
  "cost": 12,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": false,
  "desc": "生命值 +100%"
 },
 "continuity": {
  "p": "madurai",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "技能持续时间 +30%"
 },
 "flow": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": false,
  "desc": "能量上限 +100%"
 },
 "primed_steady_hands": {
  "p": "naramon",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": true,
  "desc": "后坐力 −85%"
 },
 "galvanized_crosshairs": {
  "p": "madurai",
  "cost": 12,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "命中弱点后瞄准暴击几率 +120%，持续 12 秒。弱点击杀后额外 +40%，持续 12 秒，最多 5 层"
 },
 "primed_convulsion": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Legendary",
  "exilus": false,
  "desc": "电击伤害 +165%"
 },
 "pistol_acuity": {
  "p": "naramon",
  "cost": 16,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": false,
  "desc": "弱点伤害 +350%，弱点暴击几率 +350%。无法改变多重射击"
 },
 "power_drift": {
  "p": "zenurik",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": true,
  "desc": "技能强度 +15%，抵抗击倒几率 +30%"
 },
 "vigilante_supplies": {
  "p": "naramon",
  "cost": 9,
  "kind": "PRIMARY",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 30% 转换。套装每件提供 5% 几率提升主要武器暴击等级"
 },
 "lethal_momentum": {
  "p": "madurai",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "投射物速度 +40%"
 },
 "stabilizer": {
  "p": "naramon",
  "cost": 9,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "后坐力 −60%"
 },
 "ammo_drum": {
  "p": "naramon",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Common",
  "exilus": true,
  "desc": "弹药上限 +90%"
 },
 "cautious_shot": {
  "p": "naramon",
  "cost": 10,
  "kind": "Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "自身范围攻击造成的硬直有 100% 几率减轻"
 },
 "terminal_velocity": {
  "p": "madurai",
  "cost": 7,
  "kind": "Rifle",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "投射物速度 +60%"
 },
 "steady_hands": {
  "p": "naramon",
  "cost": 9,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": true,
  "desc": "后坐力 −60%"
 },
 "pistol_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Pistol",
  "rarity": "Rare",
  "exilus": true,
  "desc": "主武器弹药按拾取量的 50% 转换为副武器弹药"
 },
 "rifle_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Assault Rifle",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 50% 转换为步枪弹药"
 },
 "shotgun_ammo_mutation": {
  "p": "naramon",
  "cost": 7,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": true,
  "desc": "副武器弹药按拾取量的 50% 转换为霰弹枪弹药"
 },
 "corrosive_projection": {
  "p": "naramon",
  "cost": -7,
  "kind": "AURA",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "敌人护甲 −18%"
 },
 "growing_power": {
  "p": "madurai",
  "cost": -7,
  "kind": "AURA",
  "rarity": "Rare",
  "exilus": false,
  "desc": "武器触发异常时为小队提供 +25% 技能强度，持续 6 秒"
 },
 "whirlwind": {
  "p": "madurai",
  "cost": 9,
  "kind": "Thrown Melee",
  "rarity": "Rare",
  "exilus": true,
  "desc": "投掷物飞行速度 +180%"
 },
 "dispatch_overdrive": {
  "p": "naramon",
  "cost": 9,
  "kind": "Melee",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "重击命中后移动速度 +60%，持续 15 秒"
 },
 "astral_twilight": {
  "p": "naramon",
  "cost": -5,
  "kind": "Glaives",
  "rarity": "Rare",
  "exilus": false,
  "desc": "战刃架势，使用环形斩击与连续抽打"
 },
 "blind_justice": {
  "p": "madurai",
  "cost": -5,
  "kind": "Nikanas",
  "rarity": "Uncommon",
  "exilus": false,
  "desc": "侍刃架势，反手握刃，以斩击与刺击为主"
 },
 "sovereign_outcast": {
  "p": "naramon",
  "cost": -5,
  "kind": "Tonfas",
  "rarity": "Rare",
  "exilus": false,
  "desc": "拐刃架势，以大幅横扫攻击为主"
 },
 "bullet_dance": {
  "p": "madurai",
  "cost": -5,
  "kind": "Gunblade",
  "rarity": "Rare",
  "exilus": false,
  "desc": "枪刃架势，交替使用射击与刀刃斩击"
 },
 "rush": {
  "p": "naramon",
  "cost": 11,
  "kind": "WARFRAME",
  "rarity": "Uncommon",
  "exilus": true,
  "desc": "冲刺速度 +30%"
 },
 "aviator": {
  "p": "vazarin",
  "cost": 7,
  "kind": "WARFRAME",
  "rarity": "Common",
  "exilus": true,
  "desc": "滞空时受到的伤害降低 40%"
 },
 "coaction_drift": {
  "p": "naramon",
  "cost": 9,
  "kind": "WARFRAME",
  "rarity": "Rare",
  "exilus": true,
  "desc": "小队光环强度 +15%，自身光环效果额外 +15%"
 },
 "galvanized_acceleration": {
  "p": "madurai",
  "cost": 12,
  "kind": "Shotgun",
  "rarity": "Rare",
  "exilus": true,
  "desc": "投射物速度与光束范围均 +30%。击杀后两项额外 +30%，持续 10 秒，最多 2 层"
 }
}

;['influence','exposure','duplicate','crescendo','vortex','animosity'].forEach((k,i)=>{
  modDB['melee_'+k]={kind:'Melee Arcane',p:'',cost:0,desc:[
    '近战触发电击异常时有 20% 几率使近战元素异常扩散到 20 米内的敌人，持续 18 秒，生效期间不可刷新。',
    '施放技能后近战腐蚀伤害 +60%，持续 25 秒，最多 +240%。',
    '造成基础暴击（黄暴）时，必定追加一次攻击。',
    '处决击杀后初始连击 +6，持续至任务结束。',
    '击杀带磁力异常的敌人时，有 45% 几率拉近 18 米内的敌人。',
    '近战命中后下次重击暴击几率 +42%，最多 +420%。'
  ][i]}
})
const slotNames=['01','02','03','04','05','06','07','08','光环','特殊功能','赋能 1','赋能 2']
function labelSlot(b,n){if(b.category===5&&n>=8)return String(n+1);return n===8&&b.category===3?'架势':slotNames[n]}
function positions(b){return [...b.slots,b.support,b.special,b.extra[0]||'',b.extra[1]||'']}
function costFor(k){
  const c=modDB[k].cost
  return c<0?c*2:Math.ceil(c/2)
}
function validatePlan(b){
  const entries=positions(b)
  const used=new Set()
  for(let n=0;n<entries.length;n++){
    const k=entries[n]
    if(!k)continue
    if(!usable(b,n,k))throw Error(labelSlot(b,n)+' 槽不适用这张卡')
    const family=k.replace(/^(primed|galvanized)_/,'')
    if(used.has(family))throw Error('不能重复安装同系列卡片')
    used.add(family)
  }
  if(b.slots.includes('own_riven'))checkRiven(b,b.riven)
  if(!b.slots.some(Boolean))throw Error('请至少安装一张常规 MOD')
  if(used.has('pistol_acuity')&&(used.has('diffusion')||used.has('lethal_torrent')))throw Error('敏锐手枪与多重射击卡冲突')
}

