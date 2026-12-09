// Types referenced by MSS.CC.ClientTrainDetailReply in cc_client_msg.proto.
const ccDetailProto = `syntax = "proto2";
package MSS.CC;

message ClientTrainDetailReply {
  optional TrainStates trainStates = 1;  // 单辆车状态信息
  optional CCDetaiStates CC1States = 2;  // CC1详细状态信息
  optional CCDetaiStates CC2States = 3;  // CC2详细状态信息
  repeated AtpInitRstByCC ccInitRst = 4;  // ATP自检状态
  optional DMIInfo dmiInfo = 5;  // DMI复显信息
}

message TrainStates {
  optional uint32 factory = 1;  // 出厂方
  optional uint32 pvid = 2;  // 列车唯一标识
  optional uint32 trainId = 3;  // 列车mss编号
  optional TodShowInfo tod_info = 4;  // TOD信息显示
  optional uint32 active_cc1 = 9;  // CC1激活状态: 0-激活; 1-非激活; 2-无效
  optional uint32 active_cc2 = 10;  // CC2激活状态: 0-激活; 1-非激活; 2-无效
  repeated DoorState doorsstate = 13;  // 车门状态
  optional TrainAlarmInfo alarminfo = 15;  // 列车故障信息
  optional TrainStateInfo stateinfo = 16;  // 列车状态信息
  optional CcVersionInfo cc1_version = 17;  // cc1版本号
  optional CcVersionInfo cc2_version = 18;  // cc2版本号
  optional string sectionLoction = 19;  // 车头区段位置
  optional string stationName = 20;  // 站名，可能为空，列车在站里才有
}

message CcVersionInfo {
  optional string map_ver = 1;  // 车载电子地图版本号
  optional string atp_ver = 2;  // ATP版本号
  optional string ato_ver = 3;  // ATO版本号
  optional string mmi_ver = 4;  // MMI版本号
}

message DoorState {
  optional bool isopen = 1;  // 车门是否打开
  optional uint32 health = 2;  // 车门状态: 0-健康; 1-异常; 2-未知
}

message TodShowInfo {
  optional uint32 driver_id = 1;  // 司机号
  optional uint32 ctrl_level = 2;  // 当前控制级别 1:ILC; 2:ITC; 3:CTC; 4:UTO; 0xFF:default 可配置
  optional uint32 hopt_mode = 3;  // 最大驾驶模式 1:RM; 2:CMI; 3:AMI; 4:CMC; 5:AMC; 6:CAM; 7:FAM; 8:CME; 9:AME; 0xFF:default 可配置
  optional uint32 ctrl_mode = 4;  // 当前驾驶模式 1:RM; 2:CMI; 3:AMI; 4:CMC; 5:AMC; 6:CAM; 7:FAM; 8:CME; 9:AME; 0xFF:default 可配置
  optional uint32 platformid = 5;  // 站台号
  optional uint32 fullload_ratio = 6;  // 乘客满载率
  optional uint32 speed = 7;  // 当前速度 0xFFFF表示无效
  optional uint32 speed_EB = 8;  // 紧急制动触发速度 0xFFFF表示无效
  optional int32 atp_precision = 9;  // 列车停车精度值(ATP): [-126,126]-停车精度数值，正数代表欠标，负数代表过标，超过精度则为边界值;0x7f-无效值
  optional int32 ato_precision = 10;  // 列车停车精度值(ATO): [-126,126]-停车精度数值，正数代表欠标，负数代表过标，超过精度则为边界值;0x7f-无效值
  optional bool runovertime = 11;  // 超时运行: true-是; false-否
  optional uint32 trainDir = 12;  // 列车方向: 0-未知; 1-向左（上行）; 2-向右（下行）
  optional uint32 modebtnpressfail = 13;  // 模式开关错误按下: 0-否; 1-是
  optional uint32 current_location = 14;  // 当前位置
  optional string terminus = 15;  // 终点站
  optional uint32 leave_countdown = 16;  // 离站倒计时
  optional uint32 arrive_countdown = 17;  // 到站倒计时
  optional uint32 next_station_distance = 18;  // 下一站距离
  optional uint32 stop_train_distance = 19;  // 停车距离
}

message TrainAlarmInfo {
  optional uint32 train_brake_fault = 1;  // 列车制动力故障: 0-正常; 1-故障; 2-未知
  optional uint32 doorOCAbr = 2;  // 车门自动开关异常: 0-正常; 1-故障; 2-未知
  optional uint32 pltTrainDoorDiffer = 3;  // 车门与屏蔽门不一致: 0-正常; 1-故障; 2-未知
  optional uint32 traindoorOpenAbr = 4;  // 车门异常打开: 0-正常; 1-故障; 2-未知
  optional uint32 emergencyExitAbr = 5;  // 逃生门异常打开: 0-正常; 1-故障; 2-未知
  optional uint32 ebfailure = 6;  // 紧急制动失效: 0-正常; 1-故障; 2-未知
  optional uint32 tractionAlarm = 7;  // 牵引异常报警: 0-正常; 1-故障; 2-未知
  optional uint32 obstacleAlarm = 8;  // 障碍物异常报警: 0-正常; 1-故障; 2-未知
  optional uint32 undervoltageAlarm = 9;  // 蓄电池欠压报警: 0-正常; 1-故障; 2-未知
  optional uint32 trainFireAlarm = 10;  // 车辆火灾: 0-正常; 1-故障; 2-未知
  optional uint32 bogieAlarm = 11;  // 转向架异常: 0-正常; 1-故障; 2-未知
  optional uint32 doorAbr = 12;  // 车门单门异常: 0-正常; 1-故障; 2-未知
  optional uint32 trainfail = 13;  // 车辆故障: 0-正常; 1-故障; 2-未知
}

message TrainStateInfo {
  optional uint32 stopStable = 1;  // 停稳状态: 0-未停稳; 1-停稳
  optional uint32 stopAccurate = 2;  // 停准状态: 0-未停准; 1-停准
  optional uint32 atp_lose_loc = 3;  // 列车位置丢失: 0-未丢失; 1-丢失
  optional uint32 train_cut_off = 4;  // 列车切断牵引: 0-没有切断; 1-切断
  optional uint32 atp_cut_off = 5;  // ATP被切除: 0-未切除; 1-切除
  optional uint32 doorstateBypass = 6;  // 车门状态旁路: 0-未旁路; 1-旁路
  optional uint32 dooruseBypass = 7;  // 车门使能旁路: 0-未旁路; 1-旁路
  optional uint32 slide_state = 8;  // 列车溜车状态: 0-未溜车; 1-前溜；2-后溜
  optional uint32 slip_state = 9;  // 列车打滑状态: 0-未打滑; 1-打滑；2-空转
  optional uint32 backward = 10;  // 列车退行: 0-未退行; 1-退行
  optional uint32 bridgeCoverOpen = 11;  // 驾驶台盖板打开: 0-关闭; 1-打开
  optional uint32 shieldCabinetOpen = 12;  // 车辆屏柜打开: 0-关闭; 1-打开
  optional uint32 emergencyHandleOff = 13;  // 紧急手柄拉下: 0-未拉下; 1-拉下
  optional uint32 stopAlignment = 14;  // 停车对位: 0x00-正常; 0xAA-欠标; 0x55-过标; 0x77-调整失败; 0xFF-无效
  optional uint32 stopAlignment_lack = 15;  // 未使用，停车对位欠标: 0-否; 1-欠标
  optional uint32 stopAlignment_out = 16;  // 未使用，停车对位过标: 0-否; 1-过标
  optional uint32 stopAlignment_fail = 17;  // 未使用，停车对位调整失败: 0-否; 1-调整失败
  optional uint32 wheel_cal_fail = 18;  // 轮径校准失败: 0-成功; 1-失败
  optional uint32 train_stopbrake = 19;  // 停放制动: 0-否; 1-是
  optional uint32 train_emergstop = 20;  // 紧急停车: 0-否; 1-是
  optional uint32 train_detaincar = 21;  // 扣车状态: 0xAA-否; 0x55-是
  optional uint32 train_tempstop = 22;  // 临时停车: 0-否; 1-是
  optional uint32 train_cleanout = 23;  // 清客状态: 0-否; 1-是
}

message CCDetaiStates {
  optional uint32 ccIndex = 1;  // CC端
  optional uint32 cc_device_id = 2;  // cc device id
  optional uint32 active = 3;  // 激活状态: 0-激活; 1-非激活; 2-未知
  optional uint32 hoststyle = 4;  // CC主备状态:0xAA: A系主用, B系备用;0x55: A系备用, B系主用;0x77: A系主用, B系故障;0x99: A系故障, B系主用;0xFF: 双系故障
  optional uint32 syncState = 5;  // CC主备同步状态: 1表示同步，0表示不同步
  optional uint32 fanState = 7;  // 风扇状态: 0-正常; 1-故障; 2-未知
  optional CommState commstates = 8;  // 通信状态
  optional bool atpFsb = 10;  // 列车实施FSB制动，0表示无效，1表示有效
  optional uint32 atpFsbRsn = 11;  // 列车实施FSB制动的原因序号
  optional bool atpEb = 12;  // 列车实施EB制动，0表示无效，1表示有效
  optional uint32 atpEbRsn = 13;  // 列车实施EB制动的原因序号
  optional bool locLose = 14;  // 列车位置丢失，0表示无效，1表示有效
  repeated uint32 locLoseRsnIndexs = 15;  // 列车位置丢失的原因序号
  repeated uint32 atoOptFaultIndexs = 16;  // ATO的运行过程中故障序号
  optional uint32 dormancyFailIndexs = 17;  // 休眠失败原因列表
  repeated uint32 awakeFailIndexs = 18;  // 唤醒失败原因列表
  repeated uint32 poweronFailIndexs = 19;  // 唤醒上电测试失败原因列表
  optional bool isAc = 20;  // ATP自检状态是否通过
  optional uint32 trnCutOff = 21;  // 列车切断牵引，0表示列车没有切断牵引，1表示列车切断了牵引，其它为非法值无效
  optional bool doorstate = 22;  // 车门状态  0 关闭，1打开
  optional uint32 KnobStatus = 23;  // A,B系强制旋钮状态，0自动 、1 A系 、2 B系
  optional CCBoardIOStateReply boardIoStateReply = 24;  // cc 返回前端的板卡IO信息
  optional uint32 rawWheelDiameter = 25;  // 轮径值
  optional int32 accel = 26;  // 加速度
  optional int32 refSpeed = 27;  // 推荐速度
  optional int32 effort = 28;  // 牵引制动输出
  optional int32 locErrDist = 29;  // 定位误差
  optional uint32 ti_host_status = 30;  // TI主机状态：0-正常，1-异常，2-未知
}

message CommState {
  enum ATSState {
    ATS_UNKNOWN = 0;  // 离线、尚无告警判定或不支持分网状态
    ATS_NORMAL = 1;
    ATS_FAULT = 2;
  }
  enum ZCState {
    ZC_UNKNOWN = 0;  // 离线、报文无效、无对应ZC状态或尚无判定
    ZC_NORMAL = 1;
    ZC_FAULT = 2;
  }
  optional uint32 zc1Id = 1;  // 移交ZC的ID
  optional uint32 zc2Id = 3;  // 接管ZC的ID，如无移交，取值0xFFFFFFFF
  optional uint32 ats1Id = 5;  // 移交ATS的ID
  optional uint32 ats2Id = 7;  // 接管ATS的ID
  optional uint32 cbiId = 9;  // 最后连接的CBI ID
  // 202 整体状态跟随 21303；208 一网正常则整体正常，双网故障则故障，其余未知。
  optional ATSState atsCommState = 10 [default = ATS_UNKNOWN];
  // 208 跟随原 21311 告警的延时产生、恢复判定；无新判定时保留上次状态。202 为未知。
  optional ATSState atsANetState = 11 [default = ATS_UNKNOWN];
  optional ATSState atsBNetState = 12 [default = ATS_UNKNOWN];
  // 202 分别表示移交ZC、接管ZC的通信状态。
  // 208/210 中zc1表示当前移动授权来源ZC的整体通信状态，zc2为未知。
  optional ZCState zc1CommState = 20 [default = ZC_UNKNOWN];
  optional ZCState zc2CommState = 21 [default = ZC_UNKNOWN];
  // 208/210 表示当前移动授权来源ZC的A/B网通信状态；202不区分网络，为未知。
  optional ZCState zcANetState = 22 [default = ZC_UNKNOWN];
  optional ZCState zcBNetState = 23 [default = ZC_UNKNOWN];
}

message AtpInitRstByCC {
  optional uint32 ccSource = 1;  // 哪一个车头: 0-CC1; 1-CC2
  optional uint32 sourceType = 2;  // 哪一系: 0-A系; 1-B系
  optional uint32 programtype = 3;  // 0-普通项目，1 UTO项目
  optional uint32 type = 4;  // 0-插钥匙自检，1-唤醒自检 （自检与扩展自检互斥采用一种）
  optional bytes hostInitRst = 5;  // 主系自检，普通项目自检结果
  optional bytes standbyInitRst = 6;  // 备系自检，普通项目自检结果
  optional bytes hostExtendInitRst = 7;  // 主系扩展自检,UTO项目自检结果（唤醒和插钥匙自检都放这里，前端配置区分byte位）
  optional bytes ExtendInitRst = 8;  // 备系扩展自检，UTO项目自检结果（唤醒和插钥匙自检都放这里，前端配置区分byte位）
}

message DMIInfo {
  optional uint32 area1_isSpeeding = 1;  // 超速报警及输出紧急制动显示
  optional string area2_termStation = 2;  // 终点站显示
  optional string area3_nextStation = 3;  // 下一站显示
  optional string area4_tripID = 4;  // 车次
  optional uint32 area4_fastOrSlow = 5;  // 快慢车
  optional double area5_targetSpeed = 6;  // 目标速度
  optional double area5_targetDis = 7;  // 目标距离
  optional double area5_stopDis = 8;  // 停车点距离
  optional double area6_recommendSpeed = 9;  // 推荐速度
  optional double area6_fsbspeed = 10;  // 全常用制动速度
  optional double area6_ebspeed = 11;  // eb速度
  optional uint32 area6_sleepStatus = 12;  // 休眠唤醒
  optional uint32 area7_traceStatus = 13;  // 牵引制动状态
  optional uint32 area8_topDriveMode = 14;  // 最高可用驾驶模式
  optional uint32 area9_trainIntegrity = 15;  // 列车完整性
  optional uint32 area10_headOrTrail = 16;  // 列车头尾设备状态显示
  optional uint32 area11_twoSysStatus = 17;  // 双系信息显示
  optional uint32 area12_obstacleWarning = 18;  // 障碍物报警显示
  optional uint32 area13_skipStatus = 19;  // 跳停、扣车显示
  optional uint32 area15_trainStopbrake = 20;  // 停放制动
  optional uint32 area16_curDriveMode = 21;  // 当前驾驶模式
  optional uint32 area17_runLevel = 22;  // 当前运行等级
  optional uint32 area18_dooruseByPass = 23;  // 门使能旁路
  optional uint32 area19_atb = 24;  // 折返状态
  optional uint32 area20_stopAreaState = 25;  // 列车进入停车窗
  optional uint32 area21_fireAndSmogWarn = 26;  // 烟火报警
  optional uint32 area22_doorStatus = 27;  // 门状态及门允许命令显示
  optional uint32 area23_departHint = 28;  // 发车信息显示
  optional uint32 area24_cmRevState = 29;  // 列车退行
  optional uint32 area25_doorCtrlMode = 30;  // 客室门控制模式显示
  optional uint32 area26_trainAndPsdStatus = 31;  // 车辆及站台门状态显示
  optional uint32 area27_snowMode = 32;  // 雨雪模式
  optional uint32 area28_devFault = 33;  // 设备故障显示
  optional uint32 area29_depotConversionArea = 34;  // 车辆段的转换区显示
  optional string area30_timeToDeparture = 35;  // 计划发车时间
  optional string area31_systime = 36;  // 系统时间
  optional uint32 area34_zcCommStatus = 37;  // ZC通信状态
  optional uint32 area34_cbiCommStatus = 38;  // CBI通信状态
  optional uint32 area34_atsCommStatus = 39;  // ATS通信状态
  optional uint32 area34_tassCommStatus = 40;  // TASS通信状态
  optional double area6_curSpeed = 41;  // 当前车速
  optional uint32 area23_stopDown = 42;  // 站停倒计时
}

message CCBoardIOStateReply {
  optional int32 logType = 1;  // 日志类型 0: DRUA, 1: DRUB
  optional uint32 pvid = 2;  // 列车号
  optional uint32 trainId = 3;  // 列车mss编号
  optional uint32 ccIndex = 4;  // CC端
  optional uint32 ccDeviceId = 5;  // cc device id
  repeated CCIOState vibIOState = 6;  // VIB码位状态
  repeated CCIOState vobInState = 7;  // VOB输出回采
  repeated CCIOState vobOutState = 8;  // VOB输出
}

message CCIOState {
  repeated IOState ioState = 1;
}

message IOState {
  optional uint32 ioCode = 1;  // IO码位
  optional uint32 codeState = 2;  // 码位状态
}`;
