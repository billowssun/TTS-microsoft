(function() {
    // 名称和分组的对照表；实际显示哪些音色以微软返回的列表为准，读不到列表时才整份使用
    var VOICES = [
        { g: 'Dragon HD Omni · 最新旗舰 (自然流畅)', v: [
            ['zh-CN-Yunqi:DragonHDOmniLatestNeural', '云奇 · 自然男声'],
            ['zh-CN-Xiaoyue:DragonHDOmniLatestNeural', '晓月 · 自然女声']
        ]},
        { g: 'Dragon HD / Flash · 极速高保真', v: [
            ['zh-CN-Xiaoxiao:DragonHDFlashLatestNeural', '晓晓 Flash · 智能女声'],
            ['zh-CN-Xiaoxiao2:DragonHDFlashLatestNeural', '晓晓2 Flash · 情感女声'],
            ['zh-CN-Yunfan:DragonHDLatestNeural', '云帆 HD · 清爽男声'],
            ['zh-CN-Xiaochen:DragonHDLatestNeural', '晓晨 HD · 标准女声'],
            ['zh-CN-Xiaochen:DragonHDFlashLatestNeural', '晓晨 Flash · 亲切女声'],
            ['zh-CN-Xiaohan:DragonHDFlashLatestNeural', '晓涵 Flash · 温暖女声'],
            ['zh-CN-Xiaoyi:DragonHDFlashLatestNeural', '晓伊 Flash · 温柔女声'],
            ['zh-CN-Xiaoyou:DragonHDFlashLatestNeural', '晓游 Flash · 活泼女声'],
            ['zh-CN-Xiaoyu:DragonHDFlashLatestNeural', '晓语 Flash · 甜美女声'],
            ['zh-CN-Xiaoshuang:DragonHDFlashLatestNeural', '晓爽 Flash · 清晰女声'],
            ['zh-CN-Yunxiao:DragonHDFlashLatestNeural', '云晓 Flash · 年轻男声'],
            ['zh-CN-Yunyi:DragonHDFlashLatestNeural', '云逸 Flash · 成熟男声'],
            ['zh-CN-Yunxia:DragonHDFlashLatestNeural', '云霞 Flash · 儒雅男声'],
            ['zh-CN-Yunye:DragonHDFlashLatestNeural', '云野 Flash · 沉稳男声'],
            ['zh-CN-Yunxi:DragonHDFlashLatestNeural', '云希 Flash · 阳光男声'],
            ['zh-CN-Yunhan:DragonHDFlashLatestNeural', '云汉 Flash · 醇厚男声']
        ]},
        { g: '标准 Neural 女声', v: [
            ['zh-CN-XiaoxiaoNeural', '晓晓 · 温暖女声'],
            ['zh-CN-XiaoyiNeural', '晓伊 · 温柔女声'],
            ['zh-CN-XiaochenNeural', '晓辰 · 标准女声'],
            ['zh-CN-XiaohanNeural', '晓涵 · 活泼女声'],
            ['zh-CN-XiaomengNeural', '晓梦 · 甜美女声'],
            ['zh-CN-XiaomoNeural', '晓墨 · 清新女声'],
            ['zh-CN-XiaoqiuNeural', '晓秋 · 成熟女声'],
            ['zh-CN-XiaorouNeural', '晓柔 · 温婉女声'],
            ['zh-CN-XiaoruiNeural', '晓睿 · 干练女声'],
            ['zh-CN-XiaoshuangNeural', '晓双 · 可爱童声'],
            ['zh-CN-XiaoyanNeural', '晓燕 · 亲切女声'],
            ['zh-CN-XiaozhenNeural', '晓珍 · 柔和女声']
        ]},
        { g: '标准 Neural 男声', v: [
            ['zh-CN-YunxiNeural', '云希 · 年轻男声'],
            ['zh-CN-YunyangNeural', '云扬 · 成熟男声'],
            ['zh-CN-YunfengNeural', '云枫 · 儒雅男声'],
            ['zh-CN-YunzeNeural', '云泽 · 温和男声'],
            ['zh-CN-YunjianNeural', '云剑 · 铿锵男声'],
            ['zh-CN-YunhaoNeural', '云浩 · 浑厚男声'],
            ['zh-CN-YunjieNeural', '云捷 · 爽朗男声'],
            ['zh-CN-YunxiaNeural', '云夏 · 亲和男声'],
            ['zh-CN-YunyeNeural', '云野 · 沉稳男声']
        ]},
        { g: '多语言 Neural (中英日韩混合)', v: [
            ['zh-CN-XiaoxiaoMultilingualNeural', '晓晓 Multilingual'],
            ['zh-CN-XiaoyuMultilingualNeural', '晓宇 Multilingual'],
            ['zh-CN-XiaochenMultilingualNeural', '晓晨 Multilingual'],
            ['zh-CN-XiaoshuangMultilingualNeural', '晓爽 Multilingual'],
            ['zh-CN-XiaoyouMultilingualNeural', '晓游 Multilingual'],
            ['zh-CN-YunfanMultilingualNeural', '云帆 Multilingual'],
            ['zh-CN-YunxiaoMultilingualNeural', '云晓 Multilingual'],
            ['zh-CN-YunyiMultilingualNeural', '云逸 Multilingual']
        ]},
        { g: '方言 Neural (地方口音)', v: [
            ['zh-CN-liaoning-XiaobeiNeural', '晓北 · 东北口音女声'],
            ['zh-CN-liaoning-YunbiaoNeural', '云飙 · 东北口音男声'],
            ['zh-CN-shaanxi-XiaoniNeural', '晓妮 · 陕西口音女声'],
            ['zh-CN-sichuan-YunxiNeural', '云玺 · 四川口音男声'],
            ['zh-CN-shandong-YunxiangNeural', '云翔 · 山东口音男声'],
            ['zh-CN-XiaoxiaoDialectsNeural', '晓晓 · 方言混合女声']
        ]},
        { g: '粤语 / 吴语 / 台湾国语', v: [
            ['zh-HK-HiuMaanNeural', '晓曼 · 粤语女声'],
            ['zh-HK-WanLungNeural', '云龙 · 粤语男声'],
            ['zh-HK-HiuGaaiNeural', '晓佳 · 粤语女声'],
            ['yue-CN-XiaoMinNeural', '晓敏 · 粤语简体女声'],
            ['yue-CN-YunSongNeural', '云松 · 粤语简体男声'],
            ['wuu-CN-XiaotongNeural', '晓桐 · 吴语女声'],
            ['wuu-CN-YunzheNeural', '云哲 · 吴语男声'],
            ['zh-TW-HsiaoChenNeural', '晓晨 · 台湾国语女声'],
            ['zh-TW-YunJheNeural', '云哲 · 台湾国语男声'],
            ['zh-TW-HsiaoYuNeural', '晓宇 · 台湾国语女声']
        ]}
    ];

    // 微软文档列出的 Flash 情绪，音色列表没带情绪时用它补上
    var FLASH_STYLES = {
        Xiaoxiao: 'angry chat cheerful customer-service excited fearful sad voice-assistant',
        Xiaoxiao2: 'affectionate angry anxious cheerful curious disappointed empathetic encouraging excited fearful guilty lonely poetry-reading sad sentimental sorry story surprised tired whispering',
        Xiaochen: 'cheerful debating empathetic live-commercial poetry-reading sad sorry',
        Xiaoyi: 'angry complaining cute gentle nervous sad shy strict',
        Xiaoyu: 'angry debating cheerful comforting sad sorry',
        Xiaohan: 'affectionate angry cheerful complaining fearful gentle sad shy strict',
        Xiaoshuang: 'chat',
        Xiaoyou: 'chat angry cheerful poetry-reading sad story cute',
        Yunxi: 'angry chat cheerful complaining depressed fearful news sad shy strict voice-assistant',
        Yunyi: 'assassin captain cavalier prince game-narrator geomancer poet',
        Yunhan: 'angry cheerful curious empathetic encouraging excited guilty lonely sad serious sorry whispering surprised tired',
        Yunxia: 'affectionate angry cheerful comforting encouraging excited fearful sad surprised'
    };

    // 键去掉了连字符和下划线，微软两种写法都有
    var STYLE_NAMES = {
        advertisementupbeat: '广告·欢快', affectionate: '亲昵', angry: '生气', anxious: '焦虑', assassin: '刺客',
        assistant: '助手', calm: '平静', captain: '船长', cavalier: '骑士', chat: '聊天', chatcasual: '随意聊天',
        cheerful: '开心', comforting: '安慰', complaining: '抱怨', curious: '好奇', customerservice: '客服',
        cute: '可爱', debating: '辩论', depressed: '低落', disappointed: '失望', disgruntled: '不满',
        documentarynarration: '纪录片解说', embarrassed: '尴尬', empathetic: '共情', encouraging: '鼓励',
        envious: '羡慕', excited: '兴奋', fearful: '害怕', friendly: '友好', gamenarrator: '游戏解说',
        gentle: '温柔', geomancer: '风水师', guilty: '愧疚', hopeful: '期待', livecommercial: '直播带货',
        lonely: '孤独', lyrical: '抒情', narrationprofessional: '专业解说', narrationrelaxed: '轻松解说',
        nervous: '紧张', news: '新闻', newscast: '新闻播报', newscastcasual: '新闻·轻松', poet: '诗人',
        poetryreading: '诗朗诵', prince: '王子', sad: '悲伤', sentimental: '感伤', serious: '严肃',
        shouting: '大喊', shy: '害羞', sorry: '抱歉', sportscommentary: '体育解说',
        sportscommentaryexcited: '体育解说·激动', story: '讲故事', strict: '严厉', surprised: '惊讶',
        terrified: '恐惧', tired: '疲惫', unfriendly: '冷淡', voiceassistant: '语音助手', whisper: '悄悄话',
        whispering: '悄悄话'
    };

    var REGIONS = { henan: '河南', guangxi: '广西', liaoning: '东北', shaanxi: '陕西', shandong: '山东', sichuan: '四川' };

    var DEFAULT_VOICE = 'zh-CN-Xiaoxiao:DragonHDFlashLatestNeural';
    var OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';
    var MAX_TEXT = 10000;
    // 微软单次最多返回 10 分钟音频，1200 字约 5 分钟，留足余量
    var SEGMENT_TEXT = 1200;
    var PARALLEL = 3;
    var RETRY_DELAY = 3000;
    var CACHE_KEY = 'tts_voices_v1';
    var CACHE_TIME = 24 * 60 * 60 * 1000;

    // ---------- 音色 ----------

    // HD 音色形如 “zh-CN-Xiaochen:DragonHDFlashLatestNeural”，返回 HD / Flash / Omni，标准音色返回空
    function family(id) {
        var match = id.match(/:DragonHD(Flash|Omni)?/i);
        return match ? (match[1] || 'HD') : '';
    }

    // 微软文档写明 HD 和 Omni 不支持调语速，Flash 没有说明
    function supportsRate(id) {
        return family(id) === '' || family(id) === 'Flash';
    }

    function flashStyles(id) {
        var name = (id.match(/^zh-CN-(\w+):DragonHDFlash/i) || [])[1];
        return FLASH_STYLES[name] ? FLASH_STYLES[name].split(' ') : [];
    }

    function groupOf(voice) {
        var type = family(voice.id);
        if (type) return type === 'Omni' ? 0 : 1;
        if (!/^zh-CN/i.test(voice.locale)) return 6;
        if (voice.locale.split('-').length > 2 || /Dialects/i.test(voice.id)) return 5;
        if (/Multilingual/i.test(voice.id)) return 4;
        return voice.gender === 'Male' ? 3 : 2;
    }

    // 给对照表里没有的新音色起一个看得懂的名字
    function labelOf(voice) {
        var name = voice.name.replace(/\s*(Dragon|HD|Omni|Flash|Latest|Neural|Multilingual)\b/gi, '').trim() || voice.id;
        var type = family(voice.id);
        var version = (voice.id.match(/:DragonHD(?:Flash|Omni)?(V[\d.]+)/i) || [])[1];
        if (type) name += ' ' + type;
        if (version) name += ' ' + version;
        if (/Multilingual/i.test(voice.id)) name += ' Multilingual';

        var region = REGIONS[voice.locale.split('-')[2]];
        var place = region ? region + '口音' :
            /^yue|^zh-HK/i.test(voice.locale) ? '粤语' :
            /^wuu/i.test(voice.locale) ? '吴语' :
            /^zh-TW/i.test(voice.locale) ? '台湾国语' : '';
        return name + ' · ' + place + (voice.gender === 'Male' ? '男声' : '女声');
    }

    // live 为空时返回整份对照表
    function buildGroups(live) {
        var groups = VOICES.map(function(group) {
            return { label: group.g, voices: [] };
        });
        var byId = {};
        var families = {};
        (live || []).forEach(function(voice) {
            byId[voice.id.toLowerCase()] = voice;
            families[family(voice.id)] = true;
        });

        var known = {};
        VOICES.forEach(function(group, index) {
            group.v.forEach(function(entry) {
                var key = entry[0].toLowerCase();
                var voice = byId[key];
                known[key] = true;
                // 微软已下架的不再显示；但如果整类都没出现在列表里，说明列表不含这一类，照旧保留
                if (live && !voice && families[family(entry[0])]) return;
                groups[index].voices.push({
                    id: voice ? voice.id : entry[0],
                    label: entry[1],
                    styles: voice && voice.styles.length ? voice.styles : flashStyles(entry[0])
                });
            });
        });

        (live || []).forEach(function(voice) {
            if (known[voice.id.toLowerCase()]) return;
            groups[groupOf(voice)].voices.push({
                id: voice.id,
                label: labelOf(voice),
                styles: voice.styles.length ? voice.styles : flashStyles(voice.id)
            });
        });

        return groups.filter(function(group) { return group.voices.length; });
    }

    function readCache() {
        try {
            return JSON.parse(localStorage.getItem(CACHE_KEY));
        } catch (error) {
            return null;
        }
    }

    function fetchVoices() {
        return (window.ttsTrial ? fetch('/api/voices') : getToken().then(function(access) {
            return fetch('https://' + access.region + '.tts.speech.microsoft.com/cognitiveservices/voices/list', {
                headers: { Authorization: 'Bearer ' + access.token }
            });
        })).then(function(response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function(list) {
            var voices = list.filter(function(item) {
                return /^(zh|yue|wuu)-/i.test(item.Locale) && item.Status !== 'Deprecated';
            }).map(function(item) {
                return {
                    id: item.ShortName,
                    name: item.LocalName || item.DisplayName || '',
                    gender: item.Gender,
                    locale: item.Locale,
                    styles: (item.StyleList || []).filter(function(style) {
                        return !/^(general|default)$/i.test(style);
                    })
                };
            });
            if (!voices.length) throw new Error('列表为空');
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), voices: voices }));
            } catch (error) { /* 无痕模式存不了，下次重新读取 */ }
            return voices;
        });
    }

    // ---------- 合成 ----------

    function httpError(status, message) {
        var error = new Error(message);
        error.status = status;
        return error;
    }

    var access = null;

    // 临时令牌 10 分钟有效，用满 8 分钟就换新的
    function getToken(fresh) {
        if (!fresh && access && Date.now() - access.at < 8 * 60 * 1000) return access.promise;
        var current = { at: Date.now() };
        current.promise = fetch('/api/token').then(function(response) {
            if (response.ok) return response.json();
            throw response.status === 401 ?
                httpError('locked', '请刷新页面，重新输入访问密码') :
                httpError('token', '没有拿到微软的临时通行证');
        });
        current.promise.catch(function() {
            if (access === current) access = null;
        });
        access = current;
        return current.promise;
    }

    function escapeXml(value) {
        return value
            .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function buildSsml(text, options) {
        var content = escapeXml(text);
        if (options.rate !== 1) {
            var percent = Math.round((options.rate - 1) * 100);
            content = '<prosody rate="' + (percent > 0 ? '+' : '') + percent + '%">' + content + '</prosody>';
        }
        if (options.style) {
            content = '<mstts:express-as style="' + escapeXml(options.style) + '">' + content + '</mstts:express-as>';
        }
        return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="zh-CN">' +
            '<voice name="' + escapeXml(options.voice) + '">' + content + '</voice></speak>';
    }

    // 和微软的计费方式一致：一个汉字算 2 个
    function unitsOf(text) {
        var han = text.match(/\p{Script=Han}/gu);
        return Array.from(text).length + (han ? han.length : 0);
    }

    function lastCut(text, pattern, from) {
        var cut = 0;
        text.replace(pattern, function(match, offset) {
            if (offset + match.length >= from) cut = offset + match.length;
            return match;
        });
        return cut;
    }

    // 优先在段落处分段，其次句末，再次逗号，最后才硬切
    function splitText(text, max) {
        var parts = [];
        while (text.length > max) {
            var head = text.slice(0, max);
            var cut = lastCut(head, /\n+/g, max / 2) ||
                lastCut(head, /[。！？!?；;…]+[”’」』"')）]*|\.\s/g, 1) ||
                lastCut(head, /[，,、：:\s]/g, 1) ||
                (/[\uD800-\uDBFF]$/.test(head) ? max - 1 : max);
            parts.push(text.slice(0, cut));
            text = text.slice(cut);
        }
        parts.push(text);
        // 只有标点或空白的段没有可读内容
        return parts.filter(function(part) { return /[\p{L}\p{N}]/u.test(part); });
    }

    function readAudio(response) {
        if (!response.ok) {
            throw httpError(response.status, {
                400: '微软没有接受这次请求，可能是这个音色不支持当前的情绪或语速，换成默认再试',
                401: '微软的临时通行证失效了，请重试',
                403: '微软拒绝了访问，请检查 Azure 密钥和区域',
                429: '请求太频繁，或者 Azure 本月免费额度用完了'
            }[response.status] || '微软服务返回 HTTP ' + response.status);
        }
        return response.arrayBuffer().then(function(buffer) {
            if (!buffer.byteLength) throw httpError(0, '微软没有返回音频');
            return buffer;
        });
    }

    function requestDirect(ssml, fresh) {
        return getToken(fresh).then(function(access) {
            return fetch('https://' + access.region + '.tts.speech.microsoft.com/cognitiveservices/v1', {
                method: 'POST',
                headers: {
                    Authorization: 'Bearer ' + access.token,
                    'Content-Type': 'application/ssml+xml',
                    'X-Microsoft-OutputFormat': OUTPUT_FORMAT
                },
                body: ssml
            });
        }).then(function(response) {
            if (response.status === 401 && !fresh) return requestDirect(ssml, true);
            return readAudio(response);
        });
    }

    function requestBackup(ssml) {
        return fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ssml: ssml })
        }).then(function(response) {
            if (response.status === 401) throw httpError('locked', '请刷新页面，重新输入访问密码');
            if (response.status === 429) {
                return response.json().catch(function() { return {}; }).then(function(data) {
                    if (data.limit) throw httpError('locked', data.error);
                    return readAudio(response);
                });
            }
            return readAudio(response);
        });
    }

    function wait(time) {
        return new Promise(function(resolve) { setTimeout(resolve, time); });
    }

    // route.direct 在一次生成里共用：有一段直连失败，后面的段就不再白试
    function synthesizeSegment(ssml, route, attempt) {
        var direct = route.direct;
        return (direct ? requestDirect(ssml) : requestBackup(ssml)).catch(function(error) {
            if (error.status === 'locked') throw error;
            // 没有状态码说明浏览器根本没连上微软；令牌拿不到或不被接受时也改走备用线路
            if (direct && (error.status === undefined || error.status === 'token' || error.status === 401)) {
                route.direct = false;
                return synthesizeSegment(ssml, route, attempt);
            }
            if ((error.status === 429 || error.status >= 500) && attempt < 3) {
                return wait(RETRY_DELAY * Math.pow(2, attempt)).then(function() {
                    return synthesizeSegment(ssml, route, attempt + 1);
                });
            }
            throw error;
        });
    }

    // 已完成的段先留着，中途失败后再点一次只补没完成的，不重复消耗额度
    var finished = {};

    function synthesize(text, options, onProgress) {
        var segments = splitText(text, Math.floor(SEGMENT_TEXT * Math.min(1, options.rate))).map(function(part) {
            return buildSsml(part, options);
        });
        if (!segments.length) return Promise.reject(new Error('没有可以朗读的文字'));

        var route = { direct: !window.ttsTrial };
        var next = 0;
        var done = 0;
        var failed = false;

        function worker() {
            if (failed || next >= segments.length) return Promise.resolve();
            var ssml = segments[next++];
            var job = finished[ssml] ? Promise.resolve(finished[ssml]) : synthesizeSegment(ssml, route, 0);
            return job.then(function(buffer) {
                finished[ssml] = buffer;
                done++;
                onProgress(done, segments.length);
                return worker();
            }, function(error) {
                failed = true;
                throw error;
            });
        }

        onProgress(0, segments.length);
        var workers = [];
        for (var i = 0; i < PARALLEL; i++) workers.push(worker());
        return Promise.all(workers).then(function() {
            // 同一格式的 MP3 是逐帧独立的，首尾相接就是一个完整文件
            var blob = new Blob(segments.map(function(ssml) { return finished[ssml]; }), { type: 'audio/mpeg' });
            finished = {};
            return { blob: blob, direct: route.direct };
        });
    }

    // ---------- 页面 ----------

    document.addEventListener('DOMContentLoaded', function() {
        var voiceSelect = document.getElementById('voiceName');
        var voiceCount = document.getElementById('voiceCount');
        var styleSelect = document.getElementById('styleName');
        var rateSelect = document.getElementById('rate');
        var optionHint = document.getElementById('optionHint');
        var synthesizeBtn = document.getElementById('synthesizeButton');
        var btnText = document.getElementById('btnText');
        var btnSpinner = document.getElementById('btnSpinner');
        var downloadBtn = document.getElementById('downloadButton');
        var audioPlayer = document.getElementById('audioPlayer');
        var audioInfo = document.getElementById('audioInfo');
        var outputCard = document.getElementById('outputCard');
        var textInput = document.getElementById('text');
        var charCount = document.getElementById('charCount');

        var trialNote = document.getElementById('trialNote');
        var trialText = document.getElementById('trialText');
        var trialUnlock = document.getElementById('trialUnlock');

        var stylesById = {};
        var audioUrl = null;
        var audioName = '';

        function addOption(parent, value, label) {
            var option = document.createElement('option');
            option.value = value;
            option.textContent = label;
            parent.appendChild(option);
        }

        function updateOptions() {
            var id = voiceSelect.value;
            var styles = stylesById[id] || [];
            var selected = styleSelect.value;
            styleSelect.textContent = '';
            addOption(styleSelect, '', styles.length ? '默认' : '无');
            styles.forEach(function(style) {
                addOption(styleSelect, style, STYLE_NAMES[style.replace(/[-_]/g, '').toLowerCase()] || style);
            });
            styleSelect.value = styles.indexOf(selected) >= 0 ? selected : '';
            styleSelect.disabled = !styles.length;

            rateSelect.disabled = !supportsRate(id);
            if (rateSelect.disabled) rateSelect.value = '1';
            optionHint.textContent = rateSelect.disabled ? '微软的 HD 和 Omni 音色不支持调语速。' :
                family(id) === 'Flash' && rateSelect.value !== '1' ? '微软没写明 Flash 音色能否调语速，长稿前先试一小段。' : '';
        }

        function showVoices(live) {
            var selected = voiceSelect.value || DEFAULT_VOICE;
            var total = 0;
            stylesById = {};
            voiceSelect.textContent = '';
            buildGroups(live).forEach(function(group) {
                var optgroup = document.createElement('optgroup');
                optgroup.label = group.label;
                group.voices.forEach(function(voice) {
                    addOption(optgroup, voice.id, voice.label);
                    stylesById[voice.id] = voice.styles;
                    total++;
                });
                voiceSelect.appendChild(optgroup);
            });
            voiceSelect.value = selected;
            if (!voiceSelect.value) voiceSelect.selectedIndex = 0;
            voiceCount.textContent = '共 ' + total + ' 种';
            updateOptions();
        }

        var cache = readCache();
        showVoices(cache && cache.voices);

        function refreshVoices() {
            if (cache && Date.now() - cache.at < CACHE_TIME) return;
            fetchVoices().then(showVoices).catch(function(error) {
                console.warn('音色列表读取失败，继续使用现有列表:', error);
            });
        }

        // 免费字数：微软把一个汉字算 2 个字符，页面上折算成汉字显示
        function showTrial() {
            var trial = window.ttsTrial;
            trialNote.hidden = !trial;
            if (!trial) return;
            trialText.textContent = trial.left > 1 ?
                '今天还能免费生成约 ' + Math.floor(trial.left / 2) + ' 个汉字，零点恢复。' :
                '今天的免费字数用完了，明天零点恢复。';
        }

        function onUnlock() {
            showTrial();
            refreshVoices();
        }

        function refreshTrial() {
            if (!window.ttsTrial) return;
            fetch('/api/auth').then(function(response) { return response.json(); }).then(function(data) {
                if (window.ttsTrial && data.public) {
                    window.ttsTrial.left = data.left;
                    showTrial();
                }
            }).catch(function() {});
        }

        trialUnlock.addEventListener('click', function() { window.ttsTrial.ask(); });
        document.addEventListener('tts-unlocked', onUnlock);
        if (window.ttsUnlocked) onUnlock();

        voiceSelect.addEventListener('change', updateOptions);
        rateSelect.addEventListener('change', updateOptions);
        synthesizeBtn.disabled = false;

        textInput.addEventListener('input', function() {
            var len = this.value.length;
            charCount.textContent = len + ' 字';
            charCount.className = len > MAX_TEXT ? 'char-count over' : 'char-count';
        });

        synthesizeBtn.addEventListener('click', function() {
            var text = textInput.value.trim();
            if (!text) {
                alert('请输入文本内容');
                return;
            }
            if (text.length > MAX_TEXT) {
                alert('文本过长，请控制在 10000 字以内');
                return;
            }
            if (window.ttsTrial && unitsOf(text) > window.ttsTrial.left) {
                alert('这段文字超出了今天剩下的免费字数，缩短一些再试。');
                return;
            }

            audioPlayer.pause();
            audioPlayer.removeAttribute('src');
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
                audioUrl = null;
            }

            synthesizeBtn.disabled = true;
            btnSpinner.style.display = 'block';
            outputCard.style.display = 'none';

            synthesize(text, {
                voice: voiceSelect.value,
                style: styleSelect.value,
                rate: Number(rateSelect.value)
            }, function(done, total) {
                btnText.textContent = '合成中...' + (total > 1 ? ' ' + done + '/' + total : '');
            }).then(function(result) {
                audioUrl = URL.createObjectURL(result.blob);
                audioName = (text.slice(0, 10).replace(/[\\/:*?"<>|\s]+/g, ' ').trim() || '语音合成') + '.mp3';
                audioPlayer.src = audioUrl;
                audioInfo.textContent = 'MP3 · ' + (result.blob.size / 1024 / 1024).toFixed(1) + ' MB · ' +
                    (result.direct ? '直连微软' : '经网站转发');
                outputCard.style.display = 'block';
            }).catch(function(error) {
                console.error('合成失败:', error);
                alert('语音合成失败: ' + (error.message || error));
            }).then(function() {
                synthesizeBtn.disabled = false;
                btnText.textContent = '生成音频';
                btnSpinner.style.display = 'none';
                refreshTrial();
            });
        });

        downloadBtn.addEventListener('click', function() {
            if (!audioUrl) return;
            var link = document.createElement('a');
            link.href = audioUrl;
            link.download = audioName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    });
})();
