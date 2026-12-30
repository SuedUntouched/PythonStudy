/* 异步 / OPC UA 关系图：两个 tab、节点/箭头点击后显示代码、输出和原理。 */
const ASYNC_DATA = {
  concurrency: {
    kicker: "ASYNCIO / 00",
    title: "先把三个概念分开：协程、任务、事件循环",
    desc: "协程是 async def 的对象；Task 是把协程交给事件循环调度；事件循环是 while True 的调度器。协程在 await 处让出控制权，事件循环去跑别的任务。",
    commands: [
      { cmd: "asyncio.run(main())", out: "创建事件循环 → 运行 main → 关闭", note: "程序入口只调用一次。" },
      { cmd: "coro = work()", out: "<coroutine object work>", note: "只是对象，不执行。" },
      { cmd: "task = asyncio.create_task(coro)", out: "Task 进入 ready 队列", note: "没有保存引用可能被 GC。" }
    ],
    bullets: [
      "并发 ≠ 并行：同一时刻只有一个协程在跑，切换发生在 await。",
      "I/O 等待适合 asyncio；CPU 计算用线程/进程。",
      "不要在协程里写 time.sleep/同步数据库长操作。"
    ]
  },
  main: {
    kicker: "ASYNCIO / MAIN",
    title: "main 协程：从 await t1 开始挂起",
    desc: "main 调用 t1 后 await；当 t1 在 sleep 处挂起，main 也停在 await t1 处。控制权回到事件循环。",
    commands: [
      { cmd: "async def main():\n    await t1()\n    print('main done')", out: "main 在 await t1() 处挂起", note: "main 不是阻塞等待，而是让出控制权。" },
      { cmd: "asyncio.run(main())", out: "运行 main，直到全部任务完成", note: "入口。" }
    ],
    bullets: [
      "await 是“等”，但等待期间事件循环可以跑别的任务。",
      "main 挂起不代表程序结束；事件循环还在。",
      "main 恢复要等 t1 完成并唤醒它。"
    ]
  },
  task: {
    kicker: "ASYNCIO / TASK",
    title: "Task：把协程包装成可调度对象",
    desc: "create_task() 把协程交给事件循环，Task 进入 ready 队列；此后可以 await、cancel、查 done/exception。",
    commands: [
      { cmd: "task = asyncio.create_task(t1())", out: "Task pending，进入就绪队列", note: "通常要保存引用。" },
      { cmd: "await task", out: "等任务完成并取结果", note: "异常会在这里重新抛出。" },
      { cmd: "task.cancel()", out: "请求取消，不是立即终止", note: "下一个 await 点响应。" }
    ],
    bullets: [
      "Task 是 Future 的子类。",
      "create_task 不 await 也会开始调度（但程序可能提前结束）。",
      "未保存引用的 Task 可能被 GC。"
    ]
  },
  loop: {
    kicker: "ASYNCIO / EVENT LOOP",
    title: "Event Loop：while True 的调度器",
    desc: "事件循环不断从 ready 队列取 Task，运行到 await；把 I/O/定时器注册给操作系统；有事件时唤醒 Task。",
    commands: [
      { cmd: "asyncio.get_running_loop()", out: "当前线程正在运行的事件循环", note: "只能在协程里调用。" },
      { cmd: "loop.is_running()", out: "True", note: "检查状态。" },
      { cmd: "asyncio.all_tasks()", out: "当前未完成的 Task 集合", note: "调试卡死。" }
    ],
    bullets: [
      "事件循环不是另一个线程。",
      "阻塞事件循环 = 所有协程被卡住。",
      "一个线程通常一个 loop；不要随意创建新 loop。"
    ]
  },
  run: {
    kicker: "ASYNCIO / RUN",
    title: "t1 运行到 await sleep(1)",
    desc: "事件循环执行 t1，直到遇到 await asyncio.sleep(1)。sleep 返回一个未完成的 Future，t1 挂起并把它交给事件循环。",
    commands: [
      { cmd: "await asyncio.sleep(1)", out: "挂起 1 秒，不阻塞其他任务", note: "底层是定时器 + Future。" },
      { cmd: "await asyncio.sleep(0)", out: "主动让出一次调度", note: "常用于让其他任务有机会运行。" }
    ],
    bullets: [
      "sleep 不是 time.sleep；它不会阻塞线程。",
      "await 后的代码要等 Future 完成才能继续。",
      "此时事件循环可以运行其他 ready Task。"
    ]
  },
  await: {
    kicker: "ASYNCIO / AWAIT",
    title: "await：等待 awaitable，期间让出控制权",
    desc: "await 后面可以是协程、Task、Future。当对象未完成时，当前 Task 挂起，事件循环接管。",
    commands: [
      { cmd: "await t1()", out: "运行协程到完成", note: "协程在后台被执行。" },
      { cmd: "await task", out: "等 Task 完成", note: "与直接 await 协程不同。" },
      { cmd: "await future", out: "等 Future.set_result 被调用", note: "底层机制。" }
    ],
    bullets: [
      "await 只能在 async def 中使用。",
      "await 一个已完成的 Future 会立即继续。",
      "如果一个 Task 永不 await，事件循环可能停止。"
    ]
  },
  future: {
    kicker: "ASYNCIO / FUTURE",
    title: "Future：未来结果的占位符",
    desc: "Future 表示一个尚未就绪的结果；可以 add_done_callback，在 set_result 时回调。Task 是 Future 的子类。",
    commands: [
      { cmd: "fut = loop.create_future()", out: "pending Future", note: "底层使用，平时少手写。" },
      { cmd: "fut.add_done_callback(cb)", out: "结果就绪时调用 cb", note: "把 Task 重新放回 ready。" },
      { cmd: "fut.set_result(value)", out: "标记完成并触发回调", note: "sleep 的定时器最终会调用。" }
    ],
    bullets: [
      "Future 本身不执行代码，它只是结果容器。",
      "Task 是带协程的 Future。",
      "事件循环依靠回调把 finished Future 对应 Task 入队。"
    ]
  },
  epoll: {
    kicker: "ASYNCIO / OS",
    title: "OS / epoll：登记定时器和 I/O",
    desc: "事件循环把定时器/网络 I/O 注册给操作系统（Linux epoll、Windows IOCP/select 等），自己不必忙等。",
    commands: [
      { cmd: "await asyncio.sleep(1)", out: "事件循环向 selector 登记 1 秒定时器", note: "文件/网络等待类似。" },
      { cmd: "loop.add_reader(fd, cb)", out: "fd 可读时触发回调", note: "底层 I/O 集成。" }
    ],
    bullets: [
      "epoll 是 Linux 的 I/O 多路复用；Windows 用不同后端。",
      "等待期间事件循环可以运行其他 Task。",
      "不要用 time.sleep 模拟；会卡整个循环。"
    ]
  },
  timer: {
    kicker: "ASYNCIO / TIMER",
    title: "1 秒到：Future.set_result 并唤醒回调",
    desc: "定时器到点后，事件循环调用对应 Future 的 done 回调；回调把 t1 重新放入 ready 队列。",
    commands: [
      { cmd: "future.set_result(None)", out: "标记 sleep 完成并触发回调", note: "事件循环下一圈调度。" },
      { cmd: "callback(task)", out: "task.step() 继续协程", note: "恢复挂起点之后。" }
    ],
    bullets: [
      "回调不是在另一个线程执行。",
      "Future 的状态变化会触发 done callbacks。",
      "t1 重新进入 ready 后等事件循环下一轮。"
    ]
  },
  time_heap: {
    kicker: "ASYNCIO / TIME HEAP",
    title: "时间堆 time heap：按到期时间排序的定时器",
    desc: "事件循环把定时任务放进时间堆（常用最小堆）；每次只关心最早到期的定时器。到点后弹出/触发回调，再把对应 Task 放回 ready 队列。",
    commands: [
      { cmd: "heapq.heappush(heap, (deadline, task))", out: "按 deadline 维护最小堆", note: "调度器内部常见实现。" },
      { cmd: "await asyncio.sleep(1)", out: "在时间堆登记 1 秒后到期", note: "不会阻塞事件循环。" },
      { cmd: "heapq.heappop(heap)", out: "取出最早到期任务", note: "到期后触发 Future 回调。" }
    ],
    bullets: [
      "时间堆回答“下一个定时任务什么时候到”；ready 队列回答“现在能跑谁”。",
      "epoll 负责 I/O/定时事件通知，事件循环负责把到期任务移到 ready。",
      "时间堆不是线程；操作仍在事件循环线程。"
    ]
  },
  callback: {
    kicker: "ASYNCIO / CALLBACK",
    title: "done callback：把 t1 重新入 ready",
    desc: "Future 完成后，done callback 负责把关联的 Task 重新放入 ready；下一轮事件循环会继续 t1 挂起点之后的代码。",
    commands: [
      { cmd: "task._step()", out: "恢复 t1 协程", note: "内部方法，调试用，不要生产调用。" },
      { cmd: "future.add_done_callback", out: "注册恢复回调", note: "Task 的核心。" }
    ],
    bullets: [
      "回调应短小，不要做阻塞操作。",
      "回调执行也在事件循环线程。",
      "异常会在 Task 上保存，await 时抛出。"
    ]
  },
  ready: {
    kicker: "ASYNCIO / READY",
    title: "ready 队列：下一圈执行谁",
    desc: "事件循环维护 ready 队列；Task 完成后、定时器到点后、I/O 就绪后都会把对应 Task 放入 ready。",
    commands: [
      { cmd: "ready.pop()", out: "取一个可运行 Task", note: "事件循环内部。" },
      { cmd: "asyncio.all_tasks()", out: "查看当前所有任务", note: "调试。" }
    ],
    bullets: [
      "ready 不是协程本身，是 Task。",
      "谁在 ready 取决于 I/O/定时器/回调。",
      "如果 ready 为空且没有 I/O，事件循环可能退出。"
    ]
  },
  resume: {
    kicker: "ASYNCIO / RESUME",
    title: "t1 恢复：从 await 后继续，print hello",
    desc: "t1 从 sleep 之后继续执行，完成后 Future result 可用，等待它的 main 被唤醒。",
    commands: [
      { cmd: "print('hello')", out: "hello", note: "sleep 之后的代码。" },
      { cmd: "return 42", out: "t1 结果 42", note: "await t1 得到结果。" }
    ],
    bullets: [
      "恢复点和 await 一一对应。",
      "协程局部变量保留在挂起状态。",
      "t1 完成会触发等待者的 Future。"
    ]
  },
  main_resume: {
    kicker: "ASYNCIO / MAIN",
    title: "main 恢复：从 await t1 处继续",
    desc: "t1 完成时，等待它的 Future 完成，main 被放回 ready；下一次调度继续 main。",
    commands: [
      { cmd: "await t1()", out: "t1 的结果", note: "main 挂起点。" },
      { cmd: "print('main done')", out: "main done", note: "t1 完成后。" }
    ],
    bullets: [
      "main 也是 Task（由 asyncio.run 调度）。",
      "main 挂起不代表退出。",
      "asyncio.run 会等 main 及它创建的任务处理完。"
    ]
  }
};

const OPC_DATA = {
  clientapp: { kicker: "CLIENT / APP", title: "业务代码：await node.read_value()", desc: "应用层只关心“我要读哪个节点”，不关心 SecureChannel/Session 细节。asyncua 负责把调用翻译成 OPC UA 服务。", commands: [{cmd:"value = await node.read_value()", out:"25.6", note:"返回原始值。"},{cmd:"dv = await node.read_data_value()", out:"DataValue(Value=..., StatusCode=Good, SourceTimestamp=...)", note:"生产采集用这个。"}], bullets:["read_value 是 read_data_value 的简化封装。","生产采集要看质量码/时间戳。","不要在协程里用 time.sleep。"] },
  asyncua: { kicker: "CLIENT / ASYNCUA", title: "asyncua Client：连接、Session、Node", desc: "asyncua.Client 封装 SecureChannel 和 Session；get_node 取 Node，Node 封装 Read/Write/Browse/Call。", commands: [{cmd:"client = Client(url)", out:"Client 对象", note:"准备连接。"},{cmd:"await client.connect()", out:"建立 SecureChannel + Session", note:"连接后可 get_node。"},{cmd:"node = client.get_node('ns=2;i=5')", out:"Node", note:"按 NodeId 取节点。"}], bullets:["Client 连一个 endpoint；多个 client 可并存。","get_node 是同步方法，不要 await。","disconnect 要关闭订阅/会话。"] },
  secure: { kicker: "PROTOCOL / SECURE", title: "SecureChannel：签名/加密通道", desc: "opc.tcp 之上先建立 SecureChannel；SecurityPolicy/SecurityMode 决定签名或加密；证书用于身份和信任。", commands: [{cmd:"await client.set_security_string('Basic256Sha256,SignAndEncrypt,cert.pem,key.pem')", out:"设置安全策略", note:"生产环境用。"},{cmd:"OpenSecureChannel", out:"协商密钥/序列号", note:"连接第一阶段。"}], bullets:["None 适合隔离实验网；生产用 SignAndEncrypt。","证书过期/不受信任会连接失败。","用户身份在 Session 阶段，不是 SecureChannel。"] },
  session: { kicker: "PROTOCOL / SESSION", title: "Session：登录、订阅、方法调用上下文", desc: "Session 由 CreateSession/ActivateSession 建立；匿名、用户名、证书等身份在这里验证；订阅、方法调用在会话上下文中执行。", commands: [{cmd:"CreateSession", out:"会话 ID、超时", note:"认证前。"},{cmd:"ActivateSession", out:"激活用户身份", note:"匿名/用户名/证书。"}], bullets:["Session 超时由服务器决定。","关闭客户端前 CloseSession。","权限不足可能在这里或写节点时失败。"] },
  service: { kicker: "PROTOCOL / SERVICES", title: "Service：Read / Write / Browse / Call / Subscription", desc: "Session 上执行具体服务。一次 Read 是请求/响应；Browse 返回地址空间；Subscription 创建监控项；Call 调方法。", commands: [{cmd:"await node.read_data_value()", out:"DataValue", note:"Attribute Service Read。"},{cmd:"await node.write_value(...)", out:"写入结果", note:"Attribute Service Write。"},{cmd:"await node.get_children()", out:"Node 列表", note:"View Service Browse。"}], bullets:["每个请求带认证、时间戳、请求 ID。","响应有 StatusCode。","不要混用读写类型。"] },
  transport: { kicker: "PROTOCOL / TRANSPORT", title: "OPC UA TCP / HTTPS", desc: "opc.tcp 使用二进制协议，默认 4840；也可 HTTPS。传输层负责分块、序列化和网络收发。", commands: [{cmd:"opc.tcp://host:4840", out:"TCP 连接", note:"UA TCP 端点。"},{cmd:"https://host:443", out:"HTTPS 传输", note:"部分场景。"}], bullets:["网络断开需重连/重建 SecureChannel。","防火墙开放 4840。","抓包不一定看得懂，优先看服务器日志/StatusCode。"] },
  server: { kicker: "SERVER", title: "OPC UA Server：暴露地址空间", desc: "服务器维护地址空间、会话、订阅和证书；也可以有历史数据/事件/报警。asyncua.Server 可以写虚拟设备。", commands: [{cmd:"server = Server()", out:"Server 对象", note:"创建。"},{cmd:"await server.init()", out:"初始化地址空间", note:"注册节点前。"},{cmd:"await server.start()", out:"开始监听", note:"async with server 自动管理。"}], bullets:["服务端有 ServerStatus 节点。","NodeManagement/AddNodes 修改地址空间。","实验用 anonymous；生产要认证。"] },
  address: { kicker: "SERVER / ADDRESS SPACE", title: "Address Space：Root → Objects → 设备 → 节点", desc: "地址空间是一棵树，用 Reference 连接；对象下面放变量/方法。", commands: [{cmd:"objects = server.get_objects_node()", out:"Objects 节点", note:"设备根。"},{cmd:"dev = await objects.add_object(idx, 'Device1')", out:"Object Node", note:"建设备。"},{cmd:"await dev.get_children()", out:"设备子节点", note:"浏览。"}], bullets:["NodeId 唯一；BrowseName 用于浏览/路径。","HasComponent/HasProperty/Organizes 是常见引用。","ns 下标要动态获取。"] },
  node: { kicker: "SERVER / NODE", title: "Node：NodeId、NodeClass、Attribute", desc: "节点不仅有值，还有类型、访问权限、描述、方法等属性。", commands: [{cmd:"await node.read_node_class()", out:"Variable / Object / Method", note:"判断节点类别。"},{cmd:"await node.read_data_type()", out:"DataType NodeId", note:"写入类型匹配。"},{cmd:"await node.read_access_level()", out:"AccessLevel", note:"判断可写。"}], bullets:["类型不匹配常见 BadTypeMismatch。","变量默认可能只读，服务端 set_writable。","NodeId 四种：i/s/g/b。"] },
  datavalue: { kicker: "SERVER / VALUE", title: "DataValue：Value + StatusCode + 时间戳", desc: "OPC UA 不是只返回裸值；质量码/源时间决定数据是否可用。", commands: [{cmd:"dv = await node.read_data_value()", out:"DataValue", note:"生产采集。"},{cmd:"dv.Value.Value", out:"原始值", note:"Variant.Value。"},{cmd:"dv.StatusCode", out:"Good/Bad/Uncertain", note:"质量码。"}], bullets:["Bad/Uncertain 不能当有效值。","SourceTimestamp 是数据源时间。","写值注意 VariantType/DataType。"] },
  subscription: { kicker: "SERVER / SUBSCRIPTION", title: "Subscription：变化推送而不是轮询", desc: "CreateSubscription 设定发布间隔；MonitoredItem 设定采样/队列/死区；值变化时 DataChangeNotification 通过 Publish 发给客户端。", commands: [{cmd:"sub = await client.create_subscription(1000, handler)", out:"Subscription", note:"发布周期 1000ms。"},{cmd:"await sub.subscribe_data_change(node)", out:"MonitoredItem", note:"订阅变量。"},{cmd:"handler(event)", out:"DataChangeNotification", note:"回调。"}], bullets:["publishing/sampling interval 越小越实时、开销越大。","queue size/deadband 控制丢包和噪声。","订阅需要保持会话/网络。"] },
  method: { kicker: "SERVER / METHOD", title: "Call Method：客户端调用服务器方法", desc: "方法节点由服务器实现；客户端传输入参数，服务器执行并返回输出参数/状态码。", commands: [{cmd:"result = await node.call_method('2:Start', args)", out:"返回值列表", note:"方法 NodeId 或方法名。"},{cmd:"await server.link_method(method, func)", out:"绑定服务端实现", note:"服务端构建时。"}], bullets:["Call 可能改变设备状态，生产要权限/确认。","参数类型/数量必须匹配。","失败看 StatusCode，不只看异常。"] },
  security: { kicker: "SECURITY", title: "安全：证书、策略、用户、权限", desc: "SecureChannel 保护传输；Session 认证用户；地址空间节点 AccessLevel/UserAccessLevel 控制权限。", commands: [{cmd:"Basic256Sha256 + SignAndEncrypt", out:"签名+加密", note:"生产推荐。"},{cmd:"client.set_user('u'); client.set_password('p')", out:"用户名认证", note:"实验可用。"}], bullets:["证书信任列表要维护。","不要用匿名接生产。","密钥/密码不要进仓库。"] },
  publish: { kicker: "PROTOCOL / PUBLISH", title: "Publish：接收订阅通知", desc: "订阅建立后，客户端周期性发 Publish 请求；服务器返回 DataChangeNotification/EventNotification/KeepAlive。", commands: [{cmd:"PublishRequest", out:"通知/心跳/重传", note:"subscription 底层。"}], bullets:["通知有 sequence number，可重传。","网络断开时通知可能丢/延迟。","应用回调里不要做长阻塞。"] },
  browse: { kicker: "SERVICE / BROWSE", title: "Browse：浏览地址空间", desc: "按 NodeId 浏览子节点/引用，返回 BrowseResult；UaExpert 的树就是 Browse 的结果。", commands: [{cmd:"await node.get_children()", out:"子节点列表", note:"常用封装。"},{cmd:"await node.get_child(['2:Device1','2:Temp'])", out:"Node", note:"按路径。"}], bullets:["BrowseName 是带命名空间的名字。","Browse 不等于读值。","按 NodeId 访问更快；按路径更可读。"] },
  read: { kicker: "SERVICE / READ", title: "Read：读 Attribute", desc: "Read 可以读 Value、DataType、AccessLevel、Description 等属性；DataValue 返回质量/时间。", commands: [{cmd:"await node.read_value()", out:"原始值", note:"最简。"},{cmd:"await node.read_attributes([ua.AttributeIds.Value])", out:"DataValue 列表", note:"批量/指定属性。"}], bullets:["不要只看 Value 不看 StatusCode。","批量读减少往返。","读取失败常见 BadNodeIdUnknown/权限。"] },
  write: { kicker: "SERVICE / WRITE", title: "Write：写 Attribute", desc: "Write 写 Value 或其他属性；类型、权限、AccessLevel 不满足会返回 Bad 状态。", commands: [{cmd:"await node.write_value(ua.Variant(1.0, ua.VariantType.Float))", out:"写入结果", note:"类型显式。"},{cmd:"await node.write_value(1.0)", out:"可能推断 Double 导致 BadTypeMismatch", note:"Float 节点要显式。"}], bullets:["类型匹配是第一位。","变量默认可能只读。","写生产设备前确认安全。"] },
  call: { kicker: "SERVICE / CALL", title: "Call：调方法", desc: "Call 在服务端执行方法；输入/输出参数是 Variant 列表。", commands: [{cmd:"await node.call_method('2:Start', ua.Variant(True, ua.VariantType.Boolean))", out:"返回结果", note:"按方法参数。"}], bullets:["方法调用可能改变设备状态。","方法 NodeId 可用 UaExpert 找。","注意权限/异常。"] }
};


const ASYNC_STEPS = [
  {
    title: "asyncio.run(main())：创建事件循环",
    line: 24, code: "asyncio.run(main())", desc: "程序入口创建事件循环，把 main 协程包装成 Task main，放入 ready 队列。此时 t1、t2 都还没有开始。",
    event: "Task main 创建并进入 ready 队列；time heap 还是空。", effect: "事件循环准备调度 Task main。",
    main: "ready", t2: "未创建", t1: "未开始", ready: ["Task main"], heap: []
  },
  {
    title: "调度 Task main，打印 main start",
    line: 16, code: 'print("main start")', desc: "事件循环从 ready 取出 Task main 并运行，直到它遇到第一个 await 或执行完。",
    event: "输出 main start；Task main 继续运行。", effect: "ready queue 暂时为空，main 仍在运行。",
    main: "running", t2: "未创建", t1: "未开始", ready: [], heap: []
  },
  {
    title: "create_task(t2())：创建 Task t2",
    line: 17, code: "task2 = asyncio.create_task(t2())", desc: "create_task 把 t2() 协程包装成 Task t2，并放到 ready 队列。注意 create_task 不会立即切过去运行 t2，main 还会继续往下执行。",
    event: "Task t2 创建，进入 ready；Task main 继续运行。", effect: "ready = [Task t2]；main 仍在当前栈上。",
    main: "running", t2: "ready", t1: "未开始", ready: ["Task t2"], heap: []
  },
  {
    title: "打印 before await t1()",
    line: 18, code: 'print("before await t1()")', desc: "main 继续执行，输出 before await t1()。此时 ready 里仍是等待调度的 Task t2。",
    event: "输出 before await t1()。", effect: "还没有创建任何 Task t1。",
    main: "running", t2: "ready", t1: "未开始", ready: ["Task t2"], heap: []
  },
  {
    title: "await t1()：await 的是 coroutine",
    line: 19, code: "r1 = await t1()", desc: "t1() 是一个 coroutine 对象。await t1() 由 Task main 直接驱动 t1，不会创建 Task t1；因此 t1 的代码就在 main 这个 Task 里运行。",
    event: "Task main 开始执行 t1()；ready 里还有 Task t2。", effect: "main 仍然是当前 Task，只是进入了 t1 协程。",
    main: "running (drives t1)", t2: "ready", t1: "running", ready: ["Task t2"], heap: []
  },
  {
    title: "t1 执行 print(\"t1 start\")",
    line: 4, code: 'print("t1 start")', desc: "t1 是 coroutine，不是新 Task。事件循环看见的仍然是 Task main，只是它现在停在 t1 的代码里。",
    event: "输出 t1 start；Task t2 仍在 ready 等待。", effect: "await t1() 还没有返回。",
    main: "running (in t1)", t2: "ready", t1: "running", ready: ["Task t2"], heap: []
  },
  {
    title: "t1 执行 await asyncio.sleep(1)",
    line: 5, code: "await asyncio.sleep(1)", desc: "sleep(1) 返回未完成的 Future。Task main 在 t1 的 sleep 处挂起，事件循环可以把 CPU 交给 ready 里的 Task t2。",
    event: "Task main 挂起；时间堆登记 1 秒定时器；ready 里只剩 Task t2。", effect: "Task main 不占用 CPU；t1 状态为等待。",
    main: "waiting (t1 sleep)", t2: "ready", t1: "waiting (sleep 1)", ready: ["Task t2"], heap: [{deadline: "1s", value: "t1 sleep"}]
  },
  {
    title: "事件循环调度 Task t2",
    line: 10, code: 'print("t2 start")', desc: "Task main 挂起后，事件循环从 ready 取出 Task t2 并运行。t2 是独立的 Task，不是 coroutine t1 的一部分。",
    event: "Task t2 运行，输出 t2 start。", effect: "ready 变为空；time heap 里还有 1s 定时器。",
    main: "waiting (t1 sleep)", t2: "running", t1: "waiting (sleep 1)", ready: [], heap: [{deadline: "1s", value: "t1 sleep"}]
  },
  {
    title: "t2 执行 await asyncio.sleep(2)",
    line: 11, code: "await asyncio.sleep(2)", desc: "t2 在 sleep(2) 处挂起，时间堆登记 2 秒定时器。此时 ready 为空，事件循环进入等待最近到期定时器的状态。",
    event: "time heap = [1s t1 sleep, 2s t2 sleep]；ready 为空。", effect: "事件循环不会忙等，而是等操作系统通知最早到期的定时器。",
    main: "waiting (t1 sleep)", t2: "waiting (sleep 2)", t1: "waiting (sleep 1)", ready: [], heap: [{deadline: "1s", value: "t1 sleep"}, {deadline: "2s", value: "t2 sleep"}]
  },
  {
    title: "1 秒到：time heap 弹出 t1 定时器",
    line: 5, code: 'print("t1 end")', desc: "1 秒定时器到期，Future.set_result 触发回调，Task main 被重新放入 ready。此时 2 秒定时器仍在 time heap 中。",
    event: "弹出 1s 定时任务；Future 完成；Task main 进入 ready。", effect: "Task t2 还在等待它的 2 秒定时器。",
    main: "ready", t2: "waiting (sleep 2)", t1: "waiting (sleep 1)", ready: ["Task main"], heap: [{deadline: "2s", value: "t2 sleep"}]
  },
  {
    title: "Task main 从 sleep 后恢复，t1 打印 t1 end",
    line: 6, code: 'print("t1 end")', desc: "事件循环调度 Task main，它从 t1 的 sleep(1) 之后继续执行。注意 t1 没有单独的 Task，恢复的仍是 Task main。",
    event: "输出 t1 end；t1 即将返回。", effect: "ready 为空，time heap 还有 2s。",
    main: "running (in t1)", t2: "waiting (sleep 2)", t1: "running", ready: [], heap: [{deadline: "2s", value: "t2 sleep"}]
  },
  {
    title: "t1 完成，await t1() 返回",
    line: 20, code: 'print("after await t1()", r1)', desc: "t1 返回 t1 result，Task main 继续执行 await 后面的代码，输出 after await t1() t1 result。await coroutine 的等待结束。",
    event: "coroutine t1 变为 done；Task main 继续。", effect: "ready 仍为空；Task t2 继续等 2s。",
    main: "running", t2: "waiting (sleep 2)", t1: "done", ready: [], heap: [{deadline: "2s", value: "t2 sleep"}]
  },
  {
    title: "await task2：await 的是 Task",
    line: 21, code: "r2 = await task2", desc: "task2 是第 3 步创建的 Task。await task2 只表示 main 等待这个 Task 完成，不会再次运行 t2 的代码，也不会创建新 Task。",
    event: "Task main 挂起，等待 Task t2；ready 为空。", effect: "time heap 里仍有 t2 的 2 秒定时器。",
    main: "waiting (Task t2)", t2: "waiting (sleep 2)", t1: "done", ready: [], heap: [{deadline: "2s", value: "t2 sleep"}]
  },
  {
    title: "2 秒到：time heap 弹出 t2 定时器",
    line: 11, code: "await asyncio.sleep(2)", desc: "2 秒定时器到期，Task t2 被重新放入 ready。main 还在等待 task2，不能运行。",
    event: "time heap 清空；Task t2 进入 ready。", effect: "Task main 仍处于等待 Task t2 的状态。",
    main: "waiting (Task t2)", t2: "ready", t1: "done", ready: ["Task t2"], heap: []
  },
  {
    title: "Task t2 恢复并完成",
    line: 12, code: 'print("t2 end")', desc: "事件循环运行 Task t2，从 sleep(2) 后继续，输出 t2 end，然后 return t2 result。Task t2 完成后，await task2 的 Task main 被唤醒。",
    event: "输出 t2 end；Task t2 done；Task main 进入 ready。", effect: "t2 的返回值 t2 result 保存到 Task；time heap 为空。",
    main: "ready", t2: "done", t1: "done", ready: ["Task main"], heap: []
  },
  {
    title: "Task main 继续并打印 main done",
    line: 22, code: 'print("main done", r2)', desc: "Task main 从 await task2 恢复，取得 r2 = t2 result，输出 main done t2 result。",
    event: "输出 main done t2 result。", effect: "Task main 即将结束。",
    main: "running", t2: "done", t1: "done", ready: [], heap: []
  },
  {
    title: "main 完成，事件循环结束",
    line: 24, code: "asyncio.run(main())", desc: "Task main 返回，asyncio.run 关闭事件循环。ready queue 和 time heap 都为空。",
    event: "全部任务完成；程序退出。", effect: "输出顺序：main start → before await t1() → t1 start → t2 start → t1 end → after await t1() t1 result → t2 end → main done t2 result。",
    main: "done", t2: "done", t1: "done", ready: [], heap: []
  }
];

const OPC_FLOW_STEPS = [
  {
    title: "构造 asyncua Client",
    line: 8, code: 'client = Client("opc.tcp://127.0.0.1:4840")',
    desc: "Client 只是准备阶段：记住 endpoint、证书、用户和超时设置，还没有真正建立 TCP 连接，也没有 SecureChannel 或 Session。",
    effect: "创建 Client 对象。", event: "连接栈：TCP —、SecureChannel —、Session —。",
    conn: "TCP — · SecureChannel — · Session —", connDetail: "尚未连接",
    op: "构造 Client", opDetail: "配置 endpoint",
    server: "—", serverDetail: "服务端尚未收到请求",
    request: [], subscription: []
  },
  {
    title: "await client.connect()",
    line: 9, code: "await client.connect()",
    desc: "connect 完成连接流程：先打开 TCP，再 OpenSecureChannel，接着 CreateSession + ActivateSession。此时才会出现 Session 和订阅上下文。",
    effect: "建立 TCP 连接、SecureChannel、Session。",
    event: "请求/响应：GetEndpoints → OpenSecureChannel → CreateSession → ActivateSession。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "Connect", opDetail: "连接与认证",
    server: "Endpoint 就绪", serverDetail: "等待节点读取",
    request: ["GetEndpoints", "OpenSecureChannel", "CreateSession", "ActivateSession"], subscription: []
  },
  {
    title: "client.get_node()：拿到 Node 句柄",
    line: 10, code: 'node = client.get_node("ns=2;i=5")',
    desc: "get_node 主要是本地解析 NodeId 并创建 Node 对象；它本身不发起 Read 请求，也不返回值。",
    effect: "得到 Node 对象，代表 ns=2;i=5。",
    event: "Node 句柄已创建；服务端地址空间里的值还没有读取。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "get_node", opDetail: "本地构造 Node 句柄",
    server: "Node ns=2;i=5", serverDetail: "尚未读取",
    request: [], subscription: []
  },
  {
    title: "await node.read_data_value()",
    line: 11, code: "dv = await node.read_data_value()",
    desc: "通过 Session 发送 ReadRequest，服务端在地址空间中定位 Node 并读取 Value 属性，返回 DataValue。",
    effect: "收到 DataValue；里面有 Value、StatusCode、SourceTimestamp。",
    event: "请求/响应：ReadRequest → ReadResponse · DataValue(25.6, Good)。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "Read", opDetail: "Attribute Service",
    server: "25.6 · Good", serverDetail: "Node ns=2;i=5",
    request: ["ReadRequest", "ReadResponse → DataValue"], subscription: []
  },
  {
    title: "打印 DataValue 的值和质量码",
    line: 12, code: "print(dv.Value.Value, dv.StatusCode)",
    desc: "DataValue.Value 是 Variant，Variant.Value 才是原始值；StatusCode 用来判断数据是否可用。",
    effect: "输出 25.6 Good。", event: "应用程序拿到可用的节点值和质量码。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "Print", opDetail: "读取 DataValue 字段",
    server: "25.6 · Good", serverDetail: "Node ns=2;i=5",
    request: [], subscription: []
  },
  {
    title: "await client.create_subscription()",
    line: 14, code: "sub = await client.create_subscription(1000, handler)",
    desc: "在 Session 上 CreateSubscription，设置 publishing interval = 1000ms 和回调 handler。订阅已经建立，但还没有监控具体节点。",
    effect: "创建 Subscription #1，发布周期 1000ms。",
    event: "请求/响应：CreateSubscriptionRequest → CreateSubscriptionResponse。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "CreateSubscription", opDetail: "Service · Subscription",
    server: "Subscription #1", serverDetail: "publishing=1000ms",
    request: ["CreateSubscriptionRequest", "CreateSubscriptionResponse"], subscription: ["Subscription #1 · 1000ms"]
  },
  {
    title: "await sub.subscribe_data_change(node)",
    line: 15, code: "await sub.subscribe_data_change(node)",
    desc: "在 Subscription 下创建 MonitoredItem，监控 Node ns=2;i=5 的 Value 变化。服务器开始采样该节点。",
    effect: "MonitoredItem #1 绑定到 Node ns=2;i=5。",
    event: "请求/响应：CreateMonitoredItemsRequest → CreateMonitoredItemsResponse。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "CreateMonitoredItems", opDetail: "Service · MonitoredItem",
    server: "MonitoredItem #1", serverDetail: "Node ns=2;i=5",
    request: ["CreateMonitoredItemsRequest", "CreateMonitoredItemsResponse"], subscription: ["Subscription #1 · 1000ms", "MonitoredItem #1 → ns=2;i=5"]
  },
  {
    title: "服务端值变化：Publish 通知",
    line: 5, code: 'print("changed:", event.monitored_item.Value.Value)',
    desc: "服务端节点变化后，服务器把 DataChangeNotification 通过 PublishResponse 发给客户端；客户端回调 handler。注意这里没有客户端主动 Read。",
    effect: "MonitoredItem 收到 DataChangeNotification；handler 打印新值。",
    event: "请求/响应：PublishRequest → PublishResponse · DataChangeNotification。",
    conn: "TCP ✓ · SecureChannel ✓ · Session ✓", connDetail: "连接栈已建立",
    op: "Publish", opDetail: "订阅推送",
    server: "25.6 → 26.8", serverDetail: "Node 值发生变化",
    request: ["PublishRequest", "PublishResponse → DataChangeNotification"], subscription: ["Subscription #1", "MonitoredItem #1 → DataChangeNotification"]
  },
  {
    title: "await client.disconnect()",
    line: 17, code: "await client.disconnect()",
    desc: "关闭订阅、 CloseSession、CloseSecureChannel，最后关闭 TCP。连接栈中的每一层都要按顺序释放。",
    effect: "连接和会话关闭。", event: "请求/响应：CloseSession → CloseSecureChannel → TCP close。",
    conn: "TCP — · SecureChannel — · Session —", connDetail: "已断开",
    op: "Disconnect", opDetail: "释放资源",
    server: "—", serverDetail: "订阅停止",
    request: ["CloseSession", "CloseSecureChannel"], subscription: ["已关闭"]
  }
];


(function () {
  const detail = document.getElementById("async-detail");
  const tabs = Array.from(document.querySelectorAll("[data-async-tab]"));
  const views = Array.from(document.querySelectorAll("[data-view]"));
  const stepper = document.getElementById("async-stepper");
  const codeLines = Array.from(document.querySelectorAll("#async-code .code-line"));
  const opcFlowCounter = document.querySelector("[data-opcflow-counter]");
  const opcFlowPrev = document.querySelector("[data-opcflow-prev]");
  const opcFlowNext = document.querySelector("[data-opcflow-next]");
  const opcFlowPlay = document.querySelector("[data-opcflow-play]");
  const opcFlowReset = document.querySelector("[data-opcflow-reset]");
  const stepCounter = document.getElementById("step-counter");
  const prevBtn = document.getElementById("step-prev");
  const nextBtn = document.getElementById("step-next");
  const playBtn = document.getElementById("step-play");
  const resetBtn = document.getElementById("step-reset");
  let currentTab = "asyncio";
  let currentStep = 0;
  let playTimer = null;
  let currentOpcStep = 0;
  let opcFlowTimer = null;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function readyText(step) {
    return step.ready.length ? `[${step.ready.join(", ")}]` : "[]";
  }

  function heapText(step) {
    if (!step.heap.length) return "[]";
    return "[" + step.heap.map((item) => `(${item.deadline}, ${item.value})`).join(", ") + "]";
  }

  function renderOpc(item) {
    detail.innerHTML = "";
    detail.appendChild(el("div", "gd-kicker", item.kicker));
    detail.appendChild(el("h2", "", item.title));
    detail.appendChild(el("p", "gd-desc", item.desc));
    detail.appendChild(el("div", "gd-section-label", "命令与可能的输出"));
    (item.commands || []).forEach((c) => {
      const box = el("div", "gd-cmd");
      box.appendChild(el("div", "cmd-name", c.cmd));
      if (c.out) box.appendChild(el("pre", "out", c.out));
      if (c.note) box.appendChild(el("small", "", c.note));
      detail.appendChild(box);
    });
    if (item.bullets && item.bullets.length) {
      detail.appendChild(el("div", "gd-section-label", "原理 / 注意"));
      const ul = el("ul", "gd-bullets");
      item.bullets.forEach((b) => ul.appendChild(el("li", "", b)));
      detail.appendChild(ul);
    }
  }

  function renderStepDetail(step, index) {
    detail.innerHTML = "";
    detail.appendChild(el("div", "gd-kicker", `ASYNCIO / STEP ${String(index + 1).padStart(2, "0")}`));
    detail.appendChild(el("h2", "", step.title));
    detail.appendChild(el("p", "gd-desc", step.desc));
    detail.appendChild(el("div", "gd-section-label", "本步运行哪一行代码"));
    const cmd = el("div", "gd-cmd");
    cmd.appendChild(el("div", "cmd-name", `L${step.line}  ${step.code}`));
    detail.appendChild(cmd);
    detail.appendChild(el("div", "gd-section-label", "作用 / 发生了什么"));
    const ul = el("ul", "gd-bullets");
    ul.appendChild(el("li", "", step.effect));
    ul.appendChild(el("li", "", step.event));
    detail.appendChild(ul);
    detail.appendChild(el("div", "gd-section-label", "本步结束后的数据结构"));
    const state = el("div", "gd-cmd");
    state.appendChild(el("div", "cmd-name", `ready = ${readyText(step)}`));
    state.appendChild(el("pre", "out", `Task main  : ${step.main}\nTask t2    : ${step.t2}\ncoroutine t1: ${step.t1}\ntime_heap  = ${heapText(step)}`));
    detail.appendChild(state);
  }

  function setStatus(id, value, detailId, detailValue) {
    const s = document.getElementById(id);
    const d = detailId ? document.getElementById(detailId) : null;
    if (s) s.textContent = value;
    if (d && detailValue !== undefined) d.textContent = detailValue;
  }

  function setStep(index) {
    if (!ASYNC_STEPS.length) return;
    currentStep = Math.max(0, Math.min(ASYNC_STEPS.length - 1, index));
    const step = ASYNC_STEPS[currentStep];
    codeLines.forEach((line) => line.classList.toggle("is-current", Number(line.dataset.line) === step.line));
    setStatus("task-main-state", step.main);
    setStatus("task-t2-state", step.t2);
    setStatus("task-t1-state", step.t1);
    const readyBox = document.getElementById("ready-queue");
    const heapBox = document.getElementById("time-heap");
    if (readyBox) readyBox.innerHTML = step.ready.length
      ? step.ready.map((item) => `<span class="queue-item">${item}</span>`).join("")
      : '<span class="queue-empty">[] 空</span>';
    if (heapBox) heapBox.innerHTML = step.heap.length
      ? step.heap.map((item) => `<span class="heap-item">(${item.deadline}, ${item.value})</span>`).join("")
      : '<span class="heap-empty">[] 空</span>';
    const eventBox = document.getElementById("step-event");
    if (eventBox) eventBox.textContent = step.event;
    if (stepCounter) stepCounter.textContent = `${currentStep + 1} / ${ASYNC_STEPS.length}`;
    if (prevBtn) prevBtn.disabled = currentStep === 0;
    if (nextBtn) nextBtn.disabled = currentStep === ASYNC_STEPS.length - 1;
    renderStepDetail(step, currentStep);
  }

  function stopPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    if (playBtn) playBtn.textContent = "▶ 播放";
  }

  function togglePlay() {
    if (playTimer) {
      stopPlay();
      return;
    }
    if (currentStep >= ASYNC_STEPS.length - 1) setStep(0);
    if (playBtn) playBtn.textContent = "⏸ 暂停";
    playTimer = setInterval(() => {
      if (currentStep >= ASYNC_STEPS.length - 1) {
        stopPlay();
        return;
      }
      setStep(currentStep + 1);
    }, 1200);
  }

  function opcEscape(value) {
    return String(value).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  }

  function setChips(box, items) {
    if (!box) return;
    box.innerHTML = items && items.length
      ? items.map((item) => `<span class="queue-item">${opcEscape(item)}</span>`).join("")
      : '<span class="queue-empty">[] 空</span>';
  }

  function renderOpcFlowDetail(step, index) {
    detail.innerHTML = "";
    detail.appendChild(el("div", "gd-kicker", `OPC UA / STEP ${String(index + 1).padStart(2, "0")}`));
    detail.appendChild(el("h2", "", step.title));
    detail.appendChild(el("p", "gd-desc", step.desc));
    detail.appendChild(el("div", "gd-section-label", "本步运行哪一行代码"));
    const cmd = el("div", "gd-cmd");
    cmd.appendChild(el("div", "cmd-name", `L${step.line}  ${step.code}`));
    detail.appendChild(cmd);
    detail.appendChild(el("div", "gd-section-label", "作用 / 发生了什么"));
    const ul = el("ul", "gd-bullets");
    ul.appendChild(el("li", "", step.effect));
    ul.appendChild(el("li", "", step.event));
    detail.appendChild(ul);
    detail.appendChild(el("div", "gd-section-label", "本步结束后的状态"));
    const state = el("div", "gd-cmd");
    state.appendChild(el("pre", "out", `连接栈 : ${step.conn}\n当前操作: ${step.op}\n服务端 : ${step.server}\n请求   : ${(step.request || []).join(" → ") || "—"}\n订阅   : ${(step.subscription || []).join(" / ") || "—"}`));
    detail.appendChild(state);
  }

  function setOpcFlowStep(index) {
    if (!OPC_FLOW_STEPS.length) return;
    currentOpcStep = Math.max(0, Math.min(OPC_FLOW_STEPS.length - 1, index));
    const step = OPC_FLOW_STEPS[currentOpcStep];
    document.querySelectorAll("#opcflow-code .code-line").forEach((line) => {
      line.classList.toggle("is-current", Number(line.dataset.line) === step.line);
    });
    setStatus("opcflow-conn", step.conn, "opcflow-conn-detail", step.connDetail);
    setStatus("opcflow-op", step.op, "opcflow-op-detail", step.opDetail);
    setStatus("opcflow-server", step.server, "opcflow-server-detail", step.serverDetail);
    setChips(document.getElementById("opcflow-request"), step.request);
    setChips(document.getElementById("opcflow-subscription"), step.subscription);
    const eventBox = document.getElementById("opcflow-event");
    if (eventBox) eventBox.textContent = step.event;
    if (opcFlowCounter) opcFlowCounter.textContent = `${currentOpcStep + 1} / ${OPC_FLOW_STEPS.length}`;
    if (opcFlowPrev) opcFlowPrev.disabled = currentOpcStep === 0;
    if (opcFlowNext) opcFlowNext.disabled = currentOpcStep === OPC_FLOW_STEPS.length - 1;
    renderOpcFlowDetail(step, currentOpcStep);
  }

  function stopOpcFlowPlay() {
    if (opcFlowTimer) {
      clearInterval(opcFlowTimer);
      opcFlowTimer = null;
    }
    if (opcFlowPlay) opcFlowPlay.textContent = "▶ 播放";
  }

  function toggleOpcFlowPlay() {
    if (opcFlowTimer) { stopOpcFlowPlay(); return; }
    if (currentOpcStep >= OPC_FLOW_STEPS.length - 1) setOpcFlowStep(0);
    if (opcFlowPlay) opcFlowPlay.textContent = "⏸ 暂停";
    opcFlowTimer = setInterval(() => {
      if (currentOpcStep >= OPC_FLOW_STEPS.length - 1) { stopOpcFlowPlay(); return; }
      setOpcFlowStep(currentOpcStep + 1);
    }, 1200);
  }


  function buildQuick() {
    const box = document.getElementById("opcua-quick");
    if (!box) return;
    box.innerHTML = "";
    const labels = [
      ["clientapp", "业务代码"], ["asyncua", "asyncua Client"], ["secure", "SecureChannel"],
      ["session", "Session"], ["service", "Service"], ["transport", "Transport"],
      ["server", "Server"], ["address", "地址空间"], ["node", "Node"],
      ["datavalue", "DataValue"], ["subscription", "订阅"], ["method", "Call 方法"],
      ["security", "证书/安全"]
    ];
    labels.forEach(([key, label]) => {
      const b = el("button", "", label);
      b.type = "button";
      b.addEventListener("click", () => setActive(key));
      box.appendChild(b);
    });
  }

  function setActive(key) {
    if (currentTab !== "opcua") return;
    document.querySelectorAll("#view-opcua [data-key]").forEach((n) => n.classList.toggle("is-active", n.dataset.key === key));
    renderOpc(OPC_DATA[key] || OPC_DATA.clientapp);
  }

  if (stepper) {
    prevBtn?.addEventListener("click", () => { stopPlay(); setStep(currentStep - 1); });
    nextBtn?.addEventListener("click", () => { stopPlay(); setStep(currentStep + 1); });
    playBtn?.addEventListener("click", togglePlay);
    resetBtn?.addEventListener("click", () => { stopPlay(); setStep(0); });
    setStep(0);
  }
  if (opcFlowPrev) {
    opcFlowPrev.addEventListener("click", () => { stopOpcFlowPlay(); setOpcFlowStep(currentOpcStep - 1); });
    opcFlowNext.addEventListener("click", () => { stopOpcFlowPlay(); setOpcFlowStep(currentOpcStep + 1); });
    opcFlowPlay.addEventListener("click", toggleOpcFlowPlay);
    opcFlowReset.addEventListener("click", () => { stopOpcFlowPlay(); setOpcFlowStep(0); });
  }

  document.querySelectorAll("#view-opcua [data-key]").forEach((n) => {
    n.addEventListener("click", () => setActive(n.dataset.key));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(n.dataset.key); }
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      stopPlay();
      stopOpcFlowPlay();
      currentTab = tab.dataset.asyncTab;
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      views.forEach((v) => v.classList.toggle("is-active", v.dataset.view === currentTab));
      if (currentTab === "asyncio") {
        setStep(currentStep);
      } else if (currentTab === "opcua") {
        buildQuick();
        setActive("clientapp");
      } else {
        setOpcFlowStep(currentOpcStep);
      }
    });
  });

  buildQuick();
})();
