(() => {
  'use strict';

  const account = 'https://github.com/aspojo/';
  const site = account + 'aspojo.github.io/';
  const projects = [
    {
      name: 'ngx-ui-split', category: '开发组件', symbol: '⊞',
      description: 'Angular 6 布局组件，支持上下、左右分区和拖动调整尺寸。',
      home: './ngx-split/index.html', source: account + 'ngx-ui-split'
    },
    {
      name: 'angular-ui-bootstrap', category: '开发组件', symbol: 'B',
      description: 'AngularJS 的 Bootstrap 组件演示，包含支持 IE8 的版本。',
      home: './angular-ui-bootstrap/index.html', source: account + 'angular-ui-bootstrap'
    },
    {
      name: 'present-ionic-react', category: '开发组件', symbol: '◎',
      description: '在浏览器中体验 Ionic React 的移动端界面组件。',
      home: './present-ionic-react/index.html', source: account + 'present-ionic-react'
    },
    {
      name: 'words-root', category: '学习', symbol: 'Aa',
      description: '英语词根学习与单词查询。',
      home: './words-root/index.html', source: account + 'words-root'
    },
    {
      name: 'java-present', category: '学习', symbol: 'J',
      description: 'Java 小工具与开发技巧分享幻灯片。',
      home: './java-present/index.html', source: account + 'reveal.js/tree/java%E6%8A%80%E6%9C%AF%E5%88%86%E4%BA%AB'
    },
    {
      name: 'common-db-query', category: '实用工具', symbol: 'DB',
      description: '通用数据库查询工具，查看项目源码与运行说明。',
      source: site + 'tree/master/common-db-query'
    },
    {
      name: '16进制转二进制', category: '实用工具', symbol: '01',
      description: '输入十六进制数值，查看对应的二进制表示。',
      home: './utils/hex2bin.html', source: site + 'blob/master/utils/hex2bin.html'
    },
    {
      name: 'SDM → BiIOM 全体报警和设备状态报文', category: '实用工具', symbol: '40',
      description: '解析 SDM 发往 BiIOM 的全体报警和设备状态报文。',
      home: './utils/cbi40.html', source: site + 'blob/master/utils/cbi40.html'
    },
    {
      name: 'SDM → BiIOM 变化报警和设备状态报文', category: '实用工具', symbol: '43',
      description: '解析 SDM 发往 BiIOM 的变化报警和设备状态报文。',
      home: './utils/cbi43.html', source: site + 'blob/master/utils/cbi43.html'
    },
    {
      name: 'MSS 报文解析工具集', category: '实用工具', symbol: '{}',
      description: '按报文类型打开对应的 MSS 协议解析工具。',
      home: './mss.html', source: site + 'blob/master/mss.html'
    },
    {
      name: '直播标题PNG生成器', category: '实用工具', symbol: 'Tt',
      description: '排版直播标题并导出 PNG 图片。',
      home: './live_rome_title_util.html', source: site + 'blob/master/live_rome_title_util.html'
    },
    {
      name: '解绳大师', category: '游戏', symbol: '✣',
      description: '拖动彩绳、拆解螺孔，在 18 个关卡中挑战空间解谜。',
      home: './rope-master/index.html', source: site + 'tree/master/rope-master'
    },
    {
      name: '小小数学家', category: '学习', symbol: '±',
      description: '一年级数学每日一练，支持作答、评分和查看解析。',
      home: './math-practice/index.html', source: site + 'tree/master/math-practice'
    }
  ];

  const sortedProjects = projects.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', {numeric: true}));
  Vue.createApp({
    data() {
      return {query: '', category: '全部', categories: ['全部', '游戏', '实用工具', '开发组件', '学习']};
    },
    computed: {
      matches() {
        const needle = this.query.toLowerCase();
        return sortedProjects.filter(project => {
          const fields = [project.name, project.description, project.category, project.home, project.source];
          return (this.category === '全部' || project.category === this.category) &&
            fields.some(field => field && field.toLowerCase().includes(needle));
        });
      }
    },
    methods: {
      resetSearch() {
        this.query = '';
        this.category = '全部';
        this.$refs.searchBox.focus();
      }
    }
  }).mount('#modules');
})();
