const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const STORAGE = {
  checklist: 'yz_checklist_v1',
  topics: 'yz_topics_v1',
  data: 'yz_data_v1',
  memory: 'yz_memory_v1',
  settings: 'yz_ai_settings_v1'
};

const DAILY_TASKS = [
  '回复1688、抖音、小红书、微信视频号、微信消息',
  '整理昨天客户问题，转成今日选题',
  '抖音发布2条：1条痛点，1条工厂展示',
  '小红书发布1篇关键词笔记/短视频',
  '微信视频号发布1条真实工厂内容',
  '拍摄5-10条机器、成品、发货、打样素材',
  '1688优化1个产品标题、主图或详情模块',
  '记录播放、评论、私信、加微信、报价、成交数据'
];

const DEFAULT_TOPICS = [
  { title: '标签为什么贴两天就掉？', type: '痛点类' },
  { title: '条码标签为什么扫不出来？', type: '痛点类' },
  { title: '标签为什么会翘边？', type: '痛点类' },
  { title: '不干胶标签定制前要确认哪4点？', type: '专业类' },
  { title: 'UL标签和普通标签有什么区别？', type: '专业类' },
  { title: 'PET标签适合哪些产品？', type: '专业类' },
  { title: '客户一批标签报废，问题出在哪里？', type: '案例类' },
  { title: '标签价格为什么差这么多？', type: '痛点类' },
  { title: '今天工厂在做一批电子产品PET标签', type: '工厂类' },
  { title: '出口产品标签要注意什么？', type: '专业类' }
];

const PLAN = [
  ['第1天', '统一账号定位', '完成抖音、小红书、视频号、1688简介。'],
  ['第2天', '拍基础素材', '机器、成品、打样、发货各拍10条。'],
  ['第3天', '优化1688产品', '完成不干胶标签链接基础优化。'],
  ['第4天', '做视频库存', '完成5条AI+真厂视频。'],
  ['第5天', '搭建话术库', '整理价格、材质、交期、打样回复。'],
  ['第6天', '发布测试', '抖音2条、小红书1篇、视频号1条。'],
  ['第7天', '周复盘', '找出有评论和私信的内容。'],
  ['第8天', '稳定发布', '进入每日4条内容节奏。'],
  ['第9天', '关键词笔记', '小红书做不干胶标签定制避坑。'],
  ['第10天', '痛点视频', '拍标签掉胶、翘边、色差。'],
  ['第11天', '工厂信任', '视频号拍今日订单。'],
  ['第12天', '1688优化', '新增条码标签链接。'],
  ['第13天', '客户问题整理', '把私信转成选题。'],
  ['第14天', '周复盘', '统计私信、加微信、报价。'],
  ['第15天', '复制有效内容', '把咨询最多的内容换角度再拍。'],
  ['第16天', '案例内容', '拍客户问题解决过程。'],
  ['第17天', '材质科普', 'PET、铜版纸、UL标签区别。'],
  ['第18天', '1688详情页', '补充材质和打样流程。'],
  ['第19天', '视频号日常', '拍发货、打样、成品检验。'],
  ['第20天', '小红书搜索', '围绕条码标签、UL标签发笔记。'],
  ['第21天', '周复盘', '确定5个重点选题方向。'],
  ['第22天', '流程固化', '固定每日选题、拍摄、剪辑、发布。'],
  ['第23天', '客服优化', '复盘客户流失原因。'],
  ['第24天', '产品页优化', '1688新增FAQ模块。'],
  ['第25天', '批量脚本', 'AI生成下周20个脚本。'],
  ['第26天', '内容矩阵', '同一选题改成3个平台版本。'],
  ['第27天', '客户跟进', '跟进所有加微信未成交客户。'],
  ['第28天', '投流准备', '筛选有咨询/成交的视频。'],
  ['第29天', '月度复盘', '统计平台、内容、客户、成交。'],
  ['第30天', '下月计划', '保留有效打法，淘汰无效内容。']
];

const SYSTEM_CONTEXT = `你是“盈志电商B2B服务器”的AI运营智能体。盈志是印刷工厂，线上主线是1688、抖音、小红书、微信视频号。前期主攻标签类：不干胶标签、条码标签、UL标签、PET标签，说明书印刷作为补充。系统目标是自然流获客、私信承接、1688/微信成交、数据复盘。内容原则：AI负责讲解，真实工厂素材负责证明。平台分工：抖音负责让客户看到；小红书负责让客户搜到；视频号负责让客户相信；1688负责承接询盘和下单。回答要贴近现实，能直接执行，不要空泛。客户问价时不要直接报价，先问尺寸、材质、数量、使用场景和样图。`;

let deferredPrompt = null;

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.style.display = 'block';
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => {
    el.style.display = 'none';
  }, 1800);
}

function copy(text) {
  navigator.clipboard.writeText(text).then(() => toast('已复制'));
}

function showPage(id) {
  $$('.page').forEach((page) => page.classList.toggle('active', page.id === id));
  $$('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.page === id));
  const active = $(`.nav-item[data-page="${id}"]`);
  if (active) $('#pageTitle').textContent = active.textContent.trim();
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initNavigation() {
  $$('.nav-item').forEach((item) => item.addEventListener('click', () => showPage(item.dataset.page)));
  $$('[data-page-jump]').forEach((btn) => btn.addEventListener('click', () => showPage(btn.dataset.pageJump)));
  $('#openMenu').addEventListener('click', () => $('#sidebar').classList.add('open'));
}

function initChecklist() {
  const state = read(STORAGE.checklist, {});
  const box = $('#dailyChecklist');
  box.innerHTML = '';
  DAILY_TASKS.forEach((task, i) => {
    const row = document.createElement('div');
    row.className = 'check-row';
    row.innerHTML = `
      <label><input type="checkbox" ${state[i] ? 'checked' : ''} data-index="${i}"> ${escapeHtml(task)}</label>
      <span class="badge">${state[i] ? '已完成' : '待执行'}</span>
    `;
    box.appendChild(row);
  });
  box.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', (e) => {
      state[e.target.dataset.index] = e.target.checked;
      write(STORAGE.checklist, state);
      initChecklist();
    });
  });
  $('#resetChecklist').addEventListener('click', () => {
    write(STORAGE.checklist, {});
    initChecklist();
    toast('今日清单已重置');
  }, { once: true });
}

function initTopics() {
  if (!localStorage.getItem(STORAGE.topics)) write(STORAGE.topics, DEFAULT_TOPICS);
  renderTopics();
  $('#addTopic').addEventListener('click', () => {
    const title = $('#topicInput').value.trim();
    const type = $('#topicType').value;
    if (!title) return toast('请填写选题');
    const topics = read(STORAGE.topics, DEFAULT_TOPICS);
    topics.unshift({ title, type });
    write(STORAGE.topics, topics);
    $('#topicInput').value = '';
    renderTopics();
    toast('选题已新增');
  });
  $('#resetTopics').addEventListener('click', () => {
    write(STORAGE.topics, DEFAULT_TOPICS);
    renderTopics();
    toast('已恢复默认选题');
  });
}

function renderTopics() {
  const topics = read(STORAGE.topics, DEFAULT_TOPICS);
  const list = $('#topicList');
  list.innerHTML = '';
  topics.forEach((topic, index) => {
    const card = document.createElement('div');
    card.className = 'topic-card';
    card.innerHTML = `
      <span class="badge">${escapeHtml(topic.type)}</span>
      <strong>${escapeHtml(topic.title)}</strong>
      <div class="topic-actions">
        <button class="btn small primary" data-action="use" data-index="${index}">生成脚本</button>
        <button class="btn small ghost" data-action="copy" data-index="${index}">复制</button>
        <button class="btn small danger" data-action="delete" data-index="${index}">删除</button>
      </div>
    `;
    list.appendChild(card);
  });
  list.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topics = read(STORAGE.topics, DEFAULT_TOPICS);
      const topic = topics[Number(btn.dataset.index)];
      if (btn.dataset.action === 'use') {
        $('#scriptTheme').value = topic.title;
        $('#scriptType').value = topic.type === '工厂类' ? '工厂类' : topic.type;
        showPage('script');
      }
      if (btn.dataset.action === 'copy') copy(topic.title);
      if (btn.dataset.action === 'delete') {
        topics.splice(Number(btn.dataset.index), 1);
        write(STORAGE.topics, topics);
        renderTopics();
      }
    });
  });
}

function generateScriptText({ platform, type, product, scene, theme }) {
  const subject = theme || `${product}定制前需要注意什么`;
  if (platform === '抖音') {
    return `【抖音短视频脚本｜${type}】\n主题：${subject}\n产品：${product}\n客户：${scene}\n\n开头3秒：\n“${subject}？很多客户一开始只问价格，但真正影响使用效果的是材质、胶水和场景。”\n\n中间讲解：\n1. 先看标签贴在哪里：纸箱、塑料、金属、电器外壳，胶水选择不一样。\n2. 再看使用环境：是否需要防水、耐磨、耐高温、长期不脱落。\n3. 如果是条码/二维码标签，还要看印刷精度和扫码清晰度。\n\n画面建议：\n印刷机运行 → ${product}近景 → 材质对比 → 包装发货。\n\n结尾引导：\n“需要做${product}，可以把尺寸、数量和使用场景发我，我帮你判断适合什么材质。”`;
  }
  if (platform === '小红书') {
    return `【小红书笔记】\n标题：${subject}｜${product}定制避坑指南\n\n正文：\n做${product}，不要一上来只问单价。B端客户更应该先确认这几个问题：\n\n1. 标签贴在哪里\n纸箱、塑料、金属、玻璃、电器外壳，适合的胶水不一样。\n\n2. 是否需要防水耐磨\n如果是${scene}，稳定性比低价更重要。\n\n3. 是否需要耐高温或长期使用\n电子电器、出口产品，建议提前确认材质要求。\n\n4. 条码是否需要扫码\n条码扫不出来，可能和尺寸、精度、覆膜、材质有关。\n\n结尾引导：\n不确定怎么选材质，可以发尺寸、数量、使用场景，我帮你判断。\n\n关键词：${product}、标签定制、不干胶标签、条码标签、印刷厂家、标签材质`;
  }
  if (platform === '微信视频号') {
    return `【微信视频号旁白】\n主题：${subject}\n\n今天工厂在做一批${product}，客户是${scene}，主要要求是贴得牢、效果稳定、交付及时。\n\n这类标签不能只看单价，关键要看贴在什么产品上、使用环境怎么样、是否需要防水耐磨或者扫码清晰。\n\n我们一般会先确认尺寸、材质、数量和使用场景，再给客户建议方案。第一次做的客户，也建议先打样确认。\n\n画面：机器运行、成品近景、工人操作、包装发货。\n\n结尾：有类似${product}需求，可以把样图和要求发过来。`;
  }
  return `【1688产品页优化】\n产品标题建议：${product}定制 印刷厂家 防水耐磨 标签贴纸 工厂定做\n\n详情页结构：\n1. 产品实拍：展示${product}成品细节。\n2. 材质选择：铜版纸、PET、PVC、热敏纸等。\n3. 工艺说明：覆膜、模切、可变数据、条码二维码印刷。\n4. 适用行业：电子电器、家电、设备、包装、出口产品。\n5. 打样流程：发需求 → 确认材质工艺 → 打样 → 确认 → 批量生产。\n6. 常见问题：价格、交期、材质、防水、扫码清晰度。\n\n询盘引导：\n请发送标签尺寸、数量、材质要求、使用场景和样图，我们会帮您核算准确报价。`;
}

function initScriptGenerator() {
  $('#generateScript').addEventListener('click', () => {
    const text = generateScriptText({
      platform: $('#scriptPlatform').value,
      type: $('#scriptType').value,
      product: $('#scriptProduct').value,
      scene: $('#scriptScene').value,
      theme: $('#scriptTheme').value.trim()
    });
    $('#scriptOutput').textContent = text;
  });
  $('#copyScript').addEventListener('click', () => copy($('#scriptOutput').textContent));
}

function localReply(message) {
  const msg = message || '';
  if (/多少|价格|报价|钱|单价/.test(msg)) {
    return `客户类型：问价格\n\n建议回复：\n可以的，价格要看尺寸、材质、数量和工艺。您方便发一下标签尺寸、数量、贴在什么产品上吗？我帮您核算准确一点。\n\n下一步：拿到尺寸、数量、使用场景，再给材质建议和报价。`;
  }
  if (/能做|可以做|做吗|定制/.test(msg)) {
    return `客户类型：问能不能做\n\n建议回复：\n可以做。我们这边是印刷工厂，可以做不干胶标签、条码标签、UL标签、PET标签等。您把样图或者需求发我，我先帮您判断材质和工艺。\n\n下一步：引导客户发样图、尺寸、数量和使用场景。`;
  }
  if (/多久|交期|几天|发货/.test(msg)) {
    return `客户类型：问交期\n\n建议回复：\n常规标签确认文件后会按数量和工艺排期，打样和大货时间不一样。您先发数量、尺寸和要求，我给您确认具体交期。\n\n下一步：确认是否需要打样、是否有急单需求。`;
  }
  if (/打样|样品/.test(msg)) {
    return `客户类型：问打样\n\n建议回复：\n可以打样。第一次做建议先打样确认，样品确认没问题后再安排批量生产，这样更稳妥。\n\n下一步：确认样品文件、材质、数量和收货信息。`;
  }
  if (/材质|防水|耐磨|耐高温|PET|铜版纸|UL/.test(msg)) {
    return `客户类型：问材质\n\n建议回复：\n材质要看使用场景。如果是电子电器产品，建议优先考虑PET材质，防水耐磨会更稳定。如果只是普通包装贴纸，铜版纸会更划算。您可以发一下使用场景，我帮您判断。\n\n下一步：问清楚贴在什么表面、是否防水、是否耐高温。`;
  }
  return `客户类型：综合咨询\n\n建议回复：\n收到。您这个需求我先帮您看一下。方便补充标签尺寸、数量、使用场景、是否需要防水耐磨、有没有样图吗？信息越完整，报价和方案越准确。\n\n下一步：引导客户补充尺寸、材质、数量、使用场景、样图。`;
}

function initService() {
  $('#generateReply').addEventListener('click', () => {
    const msg = $('#customerMessage').value.trim();
    if (!msg) return toast('请先输入客户消息');
    $('#replyOutput').textContent = localReply(msg);
  });
  $('#copyReply').addEventListener('click', () => copy($('#replyOutput').textContent));
}

function localAgent(task, product, input) {
  const problem = input || `${product}自然流获客`;
  if (task === 'daily') {
    return `【今日运营任务】\n\n1. 抖音：拍2条\n- 痛点：${product}客户常见问题，比如“${problem}”\n- 展示：机器运行、成品近景、包装发货\n\n2. 小红书：发1篇\n标题建议：${product}定制前要确认这4点\n结构：问题 → 原因 → 解决 → 适合客户 → 咨询引导\n\n3. 视频号：发1条\n主题：今天工厂在做一批${product}\n重点：真实订单、客户要求、我们怎么解决\n\n4. 1688：优化1个产品页\n补充材质、工艺、适用行业、打样流程、常见问题\n\n5. 晚上复盘\n记录播放、评论、私信、加微信、报价、成交。`;
  }
  if (task === 'topics') {
    return `【${product}选题】\n\n1. ${product}为什么会出问题？\n2. ${product}价格为什么差很多？\n3. ${product}定制前要确认哪4点？\n4. ${product}材质怎么选才稳定？\n5. 客户一批${product}报废，问题出在哪里？\n6. ${product}打样前要准备什么？\n7. ${product}适合哪些行业？\n8. ${product}为什么不能只看单价？\n9. ${product}生产流程是怎样的？\n10. 今天工厂在做一批${product}。`;
  }
  if (task === 'service') return localReply(problem);
  if (task === 'review') {
    return `【数据复盘建议】\n\n输入内容：${problem}\n\n判断方法：\n1. 播放高但私信少：标题可能吸引泛流量，内容需要更聚焦B端场景。\n2. 播放低但有私信：内容精准，继续复制同类选题。\n3. 有人问价格：下一条内容做“价格为什么差很多”。\n4. 有人问材质：下一条内容做“材质怎么选”。\n5. 有成交：把成交来源内容保存，后期可以小额投流。\n\n下一步：把带来咨询的内容换3个角度再拍。`;
  }
  if (task === '1688') {
    return generateScriptText({ platform: '1688', type: '专业类', product, scene: 'B端采购', theme: problem });
  }
  const platformMap = { douyin: '抖音', xiaohongshu: '小红书', shipinhao: '微信视频号' };
  return generateScriptText({ platform: platformMap[task] || '抖音', type: '痛点类', product, scene: '电子电器厂', theme: problem });
}

async function callRemoteAgent(task, product, input) {
  const settings = read(STORAGE.settings, {});
  if (!settings.apiKey || !settings.apiBase || !settings.model) return null;
  const userPrompt = `任务类型：${task}\n产品方向：${product}\n输入内容：${input || '请生成可执行内容'}\n\n请输出可直接执行的中文方案，适合盈志电商B2B服务器使用。`;
  const response = await fetch(settings.apiBase, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        { role: 'system', content: SYSTEM_CONTEXT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7
    })
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI接口错误：${response.status} ${errText.slice(0, 200)}`);
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content || data?.output_text || 'AI已返回，但未识别到文本内容。';
}

function initAgent() {
  $('#runAgent').addEventListener('click', async () => {
    const task = $('#agentTask').value;
    const product = $('#agentProduct').value;
    const input = $('#agentInput').value.trim();
    $('#agentOutput').textContent = '智能体正在处理...';
    try {
      const remote = await callRemoteAgent(task, product, input);
      $('#agentOutput').textContent = remote || localAgent(task, product, input);
    } catch (error) {
      $('#agentOutput').textContent = `远程AI调用失败，已切换为本地规则智能体。\n\n失败原因：${error.message}\n\n${localAgent(task, product, input)}`;
    }
  });
  $('#copyAgentOutput').addEventListener('click', () => copy($('#agentOutput').textContent));
  $('#saveAgentOutput').addEventListener('click', () => {
    const content = $('#agentOutput').textContent.trim();
    if (!content || content === '等待输入任务。') return toast('没有可保存内容');
    const memory = read(STORAGE.memory, []);
    memory.unshift({ time: new Date().toLocaleString(), content });
    write(STORAGE.memory, memory.slice(0, 50));
    renderMemory();
    toast('已存为知识记录');
  });
  renderMemory();
}

function renderMemory() {
  const memory = read(STORAGE.memory, []);
  const box = $('#memoryList');
  if (!memory.length) {
    box.innerHTML = '<div class="memory-card"><span class="meta">暂无知识记录。</span></div>';
    return;
  }
  box.innerHTML = memory.map((item, index) => `
    <div class="memory-card">
      <span class="meta">${escapeHtml(item.time)}</span>
      <pre>${escapeHtml(item.content)}</pre>
      <div class="button-row"><button class="btn small ghost" data-copy-memory="${index}">复制</button><button class="btn small danger" data-delete-memory="${index}">删除</button></div>
    </div>
  `).join('');
  box.querySelectorAll('[data-copy-memory]').forEach((btn) => btn.addEventListener('click', () => copy(memory[Number(btn.dataset.copyMemory)].content)));
  box.querySelectorAll('[data-delete-memory]').forEach((btn) => btn.addEventListener('click', () => {
    memory.splice(Number(btn.dataset.deleteMemory), 1);
    write(STORAGE.memory, memory);
    renderMemory();
  }));
}

function initSettings() {
  const dialog = $('#settingsDialog');
  $('#openSettings').addEventListener('click', () => {
    const settings = read(STORAGE.settings, {});
    $('#apiBase').value = settings.apiBase || 'https://api.openai.com/v1/chat/completions';
    $('#apiModel').value = settings.model || 'gpt-4o-mini';
    $('#apiKey').value = settings.apiKey || '';
    dialog.showModal();
  });
  $('#saveSettings').addEventListener('click', (event) => {
    event.preventDefault();
    write(STORAGE.settings, {
      apiBase: $('#apiBase').value.trim(),
      model: $('#apiModel').value.trim(),
      apiKey: $('#apiKey').value.trim()
    });
    dialog.close();
    toast('AI设置已保存');
  });
  $('#clearSettings').addEventListener('click', (event) => {
    event.preventDefault();
    localStorage.removeItem(STORAGE.settings);
    $('#apiBase').value = '';
    $('#apiModel').value = '';
    $('#apiKey').value = '';
    dialog.close();
    toast('AI设置已清除');
  });
}

function initData() {
  $('#dataDate').value = new Date().toISOString().slice(0, 10);
  renderData();
  $('#addData').addEventListener('click', () => {
    const row = {
      date: $('#dataDate').value || new Date().toISOString().slice(0, 10),
      platform: $('#dataPlatform').value,
      title: $('#dataTitle').value.trim(),
      views: Number($('#dataViews').value || 0),
      comments: Number($('#dataComments').value || 0),
      messages: Number($('#dataMessages').value || 0),
      wechat: Number($('#dataWechat').value || 0),
      quotes: Number($('#dataQuotes').value || 0),
      deals: Number($('#dataDeals').value || 0),
      note: $('#dataNote').value.trim()
    };
    if (!row.title) return toast('请填写内容标题');
    const rows = read(STORAGE.data, []);
    rows.unshift(row);
    write(STORAGE.data, rows);
    ['dataTitle','dataViews','dataComments','dataMessages','dataWechat','dataQuotes','dataDeals','dataNote'].forEach((id) => { $(`#${id}`).value = ''; });
    renderData();
    toast('数据已新增');
  });
  $('#clearData').addEventListener('click', () => {
    if (!confirm('确定清空全部数据？')) return;
    write(STORAGE.data, []);
    renderData();
  });
  $('#exportData').addEventListener('click', exportCsv);
}

function renderData() {
  const rows = read(STORAGE.data, []);
  const tbody = $('#dataRows');
  tbody.innerHTML = rows.map((row, index) => `
    <tr>
      <td>${escapeHtml(row.date)}</td>
      <td>${escapeHtml(row.platform)}</td>
      <td>${escapeHtml(row.title)}</td>
      <td>${row.views}</td>
      <td>${row.comments}</td>
      <td>${row.messages}</td>
      <td>${row.wechat}</td>
      <td>${row.quotes}</td>
      <td>${row.deals}</td>
      <td>${escapeHtml(row.note)}</td>
      <td><button class="btn small danger" data-delete-row="${index}">删除</button></td>
    </tr>
  `).join('');
  tbody.querySelectorAll('[data-delete-row]').forEach((btn) => btn.addEventListener('click', () => {
    rows.splice(Number(btn.dataset.deleteRow), 1);
    write(STORAGE.data, rows);
    renderData();
  }));
  const total = rows.reduce((acc, row) => {
    acc.views += Number(row.views || 0);
    acc.messages += Number(row.messages || 0);
    acc.wechat += Number(row.wechat || 0);
    acc.quotes += Number(row.quotes || 0);
    acc.deals += Number(row.deals || 0);
    return acc;
  }, { views: 0, messages: 0, wechat: 0, quotes: 0, deals: 0 });
  $('#statsBox').textContent = rows.length
    ? `共${rows.length}条记录｜浏览${total.views}｜私信${total.messages}｜加微信${total.wechat}｜报价${total.quotes}｜成交${total.deals}`
    : '暂无数据。';
}

function exportCsv() {
  const rows = read(STORAGE.data, []);
  if (!rows.length) return toast('暂无数据可导出');
  const headers = ['日期','平台','标题','播放/浏览','评论','私信','加微信','报价','成交','备注'];
  const body = rows.map((r) => [r.date, r.platform, r.title, r.views, r.comments, r.messages, r.wechat, r.quotes, r.deals, r.note]
    .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  const blob = new Blob(['\ufeff' + [headers.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `盈志B2B服务器数据_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function initPlan() {
  $('#planGrid').innerHTML = PLAN.map(([day, title, desc]) => `
    <div class="plan-day"><b>${day}</b><strong>${escapeHtml(title)}</strong><span>${escapeHtml(desc)}</span></div>
  `).join('');
}

function initPwa() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    $('#installBtn').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $('#installBtn').hidden = true;
  });
}

function initGlobal() {
  $('#saveSnapshot').addEventListener('click', () => toast('数据已保存在本机浏览器'));
}

function bootstrap() {
  initNavigation();
  initChecklist();
  initTopics();
  initScriptGenerator();
  initService();
  initAgent();
  initSettings();
  initData();
  initPlan();
  initPwa();
  initGlobal();
}

bootstrap();
