// music.js - 音乐管理功能

(function() {
  const musicContent = document.getElementById('music-content');
  if (!musicContent) return;

  const musicUploadForm = document.getElementById('musicUploadForm');
  const musicFileInput = document.getElementById('musicFileInput');
  const musicTypeSelect = document.getElementById('musicTypeSelect');
  const musicNameInput = document.getElementById('musicNameInput');
  const musicUploadStatus = document.getElementById('musicUploadStatus');
  const musicList = document.getElementById('musicList');
  const musicCountBadge = document.getElementById('musicCountBadge');

  // 加载音乐列表
  function loadMusicList() {
    if (!musicList) return;

    musicList.innerHTML = '<div class="loading">加载中...</div>';
    if (musicCountBadge) musicCountBadge.textContent = '加载中';

    axios.get('/api/music/all')
      .then(function(res) {
        if (res.data && res.data.code === 200 && Array.isArray(res.data.data)) {
          const musics = res.data.data;
          renderMusicList(musics);
          if (musicCountBadge) musicCountBadge.textContent = `${musics.length} 首`;
        } else {
          musicList.innerHTML = '<div class="error">加载失败，请稍后重试</div>';
          if (musicCountBadge) musicCountBadge.textContent = '加载失败';
        }
      })
      .catch(function(error) {
        console.error('加载音乐列表失败:', error);
        musicList.innerHTML = '<div class="error">加载失败，请稍后重试</div>';
        if (musicCountBadge) musicCountBadge.textContent = '加载失败';
      });
  }

  // 渲染音乐列表
  function renderMusicList(musics) {
    if (!musicList) return;

    if (!musics || musics.length === 0) {
      musicList.innerHTML = '<div class="empty">暂无音乐数据</div>';
      return;
    }

    musicList.innerHTML = '';
    musics.forEach(function(music) {
      const musicItem = document.createElement('div');
      musicItem.className = 'music-item';
      musicItem.innerHTML = `
        <div class="music-info">
          <h3>${escapeHtml(music.title)}</h3>
          <p>类型: ${escapeHtml(music.type)}</p>
          <p>作者: ${escapeHtml(music.author)}</p>
          <p>文件: ${escapeHtml(music.url ? music.url.split('/').pop() : '未知')}</p>
        </div>
        <div class="music-actions">
          <button class="delete-btn" onclick="deleteMusic(${music.id})">删除</button>
        </div>
      `;
      musicList.appendChild(musicItem);
    });
  }

  // 删除音乐
  window.deleteMusic = function(id) {
    if (!id) return;

    if (!confirm('确定要删除这首音乐吗？')) return;

    axios.delete(`/api/music/delete?id=${id}`)
      .then(function(res) {
        if (res.data && res.data.code === 200) {
          alert('删除成功');
          loadMusicList();
        } else {
          alert('删除失败: ' + (res.data.msg || '未知错误'));
        }
      })
      .catch(function(error) {
        console.error('删除音乐失败:', error);
        alert('删除失败，请稍后重试');
      });
  };

  // 上传音乐
  function handleMusicUpload(e) {
    e.preventDefault();

    if (!musicFileInput.files || musicFileInput.files.length === 0) {
      showUploadStatus('请选择音乐文件', 'error');
      return;
    }

    const file = musicFileInput.files[0];
    if (!file.name.endsWith('.mp3')) {
      showUploadStatus('请上传MP3格式的音乐文件', 'error');
      return;
    }

    const musicType = musicTypeSelect.value;
    const musicName = musicNameInput.value.trim();

    if (!musicType) {
      showUploadStatus('请选择音乐类型', 'error');
      return;
    }

    if (!musicName) {
      showUploadStatus('请输入音乐名称', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', musicType);
    formData.append('name', musicName);

    showUploadStatus('上传中...', 'loading');

    axios.post('/api/music/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
      .then(function(res) {
        if (res.data && res.data.code === 200) {
          showUploadStatus('上传成功', 'success');
          // 重置表单
          musicUploadForm.reset();
          // 重新加载音乐列表
          loadMusicList();
        } else {
          showUploadStatus('上传失败: ' + (res.data.msg || '未知错误'), 'error');
        }
      })
      .catch(function(error) {
        console.error('上传音乐失败:', error);
        showUploadStatus('上传失败，请稍后重试', 'error');
      });
  }

  // 显示上传状态
  function showUploadStatus(message, type) {
    if (!musicUploadStatus) return;

    musicUploadStatus.textContent = message;
    musicUploadStatus.className = `music-form-status ${type}`;
  }

  // 转义HTML字符
  function escapeHtml(text) {
    return String(text || '').replace(/[&<>"']/g, function(character) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
    });
  }

  // 初始化音乐管理
  function initMusicManagement() {
    if (!musicContent) return;

    // 加载音乐列表
    loadMusicList();

    // 绑定上传表单
    if (musicUploadForm) {
      musicUploadForm.addEventListener('submit', handleMusicUpload);
    }
  }

  // 当音乐管理页面显示时加载数据
  window.addEventListener('showPage', function(e) {
    if (e.detail === 'music') {
      initMusicManagement();
    }
  });

  // 监听页面哈希变化，当切换到音乐管理页面时加载数据
  window.addEventListener('hashchange', function() {
    if (window.location.hash === '#music') {
      initMusicManagement();
    }
  });

  // 页面加载时初始化
  document.addEventListener('DOMContentLoaded', function() {
    // 无论音乐管理页面是否显示，都初始化音乐管理功能
    initMusicManagement();
  });

  // 检查是否有showPage函数，如果没有，添加一个
  if (typeof showPage !== 'function') {
    window.showPage = function(page, element) {
      // 隐藏所有页面
      const pages = ['home', 'profile', 'consult', 'appointment', 'music'];
      pages.forEach(function(p) {
        const pageContent = document.getElementById(p + '-content');
        if (pageContent) {
          pageContent.style.display = 'none';
        }
      });
      
      // 显示当前页面
      const currentPageContent = document.getElementById(page + '-content');
      if (currentPageContent) {
        currentPageContent.style.display = 'block';
      }
      
      // 更新导航状态
      const menuItems = document.querySelectorAll('.sidebar-menu a');
      menuItems.forEach(function(item) {
        item.classList.remove('active');
      });
      if (element) {
        element.classList.add('active');
      }
      
      // 触发showPage事件
      const event = new CustomEvent('showPage', { detail: page });
      window.dispatchEvent(event);
    };
  }
})();
