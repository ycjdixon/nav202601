// 全局常量
const EDIT_PASSWORD = "123.321"; // 初始编辑密码
const KV_KEY = "nav_data";       // KV 存储的键名

// DOM 元素
const editBtn = document.getElementById("edit-btn");
const passwordModal = document.getElementById("password-modal");
const passwordInput = document.getElementById("password-input");
const confirmPwdBtn = document.getElementById("confirm-pwd");
const cancelPwdBtn = document.getElementById("cancel-pwd");
const editArea = document.getElementById("edit-area");
const editContent = document.getElementById("edit-content");
const saveEditBtn = document.getElementById("save-edit");
const navContent = document.getElementById("nav-content");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");

// 初始化：加载 KV 中的导航数据
async function init() {
    try {
        const navData = await getKVData();
        if (navData) {
            editContent.value = navData;
            renderNavContent(navData);
        } else {
            // 初始默认数据（参考你的截图）
            const defaultData = `# 新闻资讯
[凤凰网](https://www.ifeng.com/)
[环球网](https://www.huanqiu.com/)
[腾讯网](https://www.qq.com/)
[新浪网](https://www.sina.com.cn/)
[参考消息](https://www.cankaoxiaoxi.com/)
[宁波网](https://www.cnnb.com.cn/)
[东方热线](https://www.cnool.net/)

# 财经
[东方财富网](https://www.eastmoney.com/)
[财联社](https://www.cls.cn/)
[同花顺](https://www.10jqka.com.cn/)
[金融界](https://www.jj.com.cn/)
[中金在线](https://www.cnfol.com/)
[上交所](https://www.sse.com.cn/)
[深交所](https://www.cnfol.com/)

# 工作
[好会计](https://h.chanjet.com/)
[T+外网](https://yjcdixon.kmdns.net:7000/tplus/view/login.html)
[T+局域网](http://192.168.0.95:7000/tplus/view/login.html)
[得力+](https://v2-web.delicoud.com/login)
[高鑫零售r87591-5859](https://rt-supplier.rt-mart.com/pages)
[国家税务总局](https://www.chinatax.gov.cn/index.html)
[发票查询](https://inv-veri.chinatax.gov.cn/)`;
            editContent.value = defaultData;
            await saveKVData(defaultData);
            renderNavContent(defaultData);
        }
    } catch (error) {
        console.error("初始化失败：", error);
        alert("加载导航数据失败，请检查 KV 配置！");
    }
}

// 从 Cloudflare KV 获取数据
async function getKVData() {
    try {
        const response = await fetch(`/api/getKV?key=${KV_KEY}`);
        const data = await response.json();
        return data.value || null;
    } catch (error) {
        console.error("获取 KV 数据失败：", error);
        return null;
    }
}

// 保存数据到 Cloudflare KV
async function saveKVData(value) {
    try {
        const response = await fetch("/api/saveKV", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ key: KV_KEY, value }),
        });
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error("保存 KV 数据失败：", error);
        return false;
    }
}

// 渲染导航内容
function renderNavContent(markdownStr) {
    navContent.innerHTML = "";
    // 解析 markdown 格式的导航数据
    const lines = markdownStr.trim().split("\n");
    let currentCategory = null;
    let categoryElement = null;
    let linksContainer = null;

    lines.forEach(line => {
        line = line.trim();
        if (!line) return;

        // 匹配分类标题（# 开头）
        if (line.startsWith("# ")) {
            currentCategory = line.slice(2).trim();
            // 创建分类容器
            categoryElement = document.createElement("div");
            categoryElement.className = "nav-category";
            // 创建分类标题
            const titleElement = document.createElement("h2");
            titleElement.textContent = currentCategory;
            categoryElement.appendChild(titleElement);
            // 创建链接容器
            linksContainer = document.createElement("div");
            linksContainer.className = "nav-links";
            categoryElement.appendChild(linksContainer);
            // 添加到页面
            navContent.appendChild(categoryElement);
            return;
        }

        // 匹配链接（[名称](url) 格式）
        const linkMatch = line.match(/\[(.+)\]\((.+)\)/);
        if (linkMatch && currentCategory) {
            const [, name, url] = linkMatch;
            const linkItem = document.createElement("div");
            linkItem.className = "nav-link-item";
            const linkElement = document.createElement("a");
            linkElement.href = url;
            linkElement.target = "_blank"; // 新标签页打开
            linkElement.textContent = name;
            linkItem.appendChild(linkElement);
            linksContainer.appendChild(linkItem);
        }
    });
}

// 搜索功能
function searchNav() {
    const keyword = searchInput.value.trim().toLowerCase();
    if (!keyword) {
        init(); // 清空搜索时重新加载全部
        return;
    }

    const navLinks = document.querySelectorAll(".nav-link-item a");
    navLinks.forEach(link => {
        const text = link.textContent.toLowerCase();
        const href = link.href.toLowerCase();
        if (text.includes(keyword) || href.includes(keyword)) {
            link.closest(".nav-link-item").style.display = "block";
        } else {
            link.closest(".nav-link-item").style.display = "none";
        }
    });

    // 隐藏空分类
    const categories = document.querySelectorAll(".nav-category");
    categories.forEach(category => {
        const visibleLinks = category.querySelectorAll(".nav-link-item:not([style*='display: none'])");
        if (visibleLinks.length === 0) {
            category.style.display = "none";
        } else {
            category.style.display = "block";
        }
    });
}

// 事件监听
// 编辑按钮点击：显示密码弹窗
editBtn.addEventListener("click", () => {
    passwordModal.classList.remove("hidden");
    passwordInput.value = "";
});

// 取消密码验证
cancelPwdBtn.addEventListener("click", () => {
    passwordModal.classList.add("hidden");
});

// 确认密码验证
confirmPwdBtn.addEventListener("click", () => {
    const inputPwd = passwordInput.value.trim();
    if (inputPwd === EDIT_PASSWORD) {
        passwordModal.classList.add("hidden");
        editArea.classList.remove("hidden");
    } else {
        alert("密码错误！请重新输入");
        passwordInput.value = "";
    }
});

// 保存编辑内容
saveEditBtn.addEventListener("click", async () => {
    const newData = editContent.value.trim();
    if (!newData) {
        alert("编辑内容不能为空！");
        return;
    }

    const success = await saveKVData(newData);
    if (success) {
        alert("保存成功！");
        editArea.classList.add("hidden");
        renderNavContent(newData);
    } else {
        alert("保存失败，请重试！");
    }
});

// 搜索按钮点击
searchBtn.addEventListener("click", searchNav);
// 搜索框回车触发搜索
searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchNav();
});

// 页面加载完成后初始化
window.addEventListener("DOMContentLoaded", init);

// Cloudflare Worker 接口（需在 wrangler.toml 中配置 KV 命名空间）
export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        // 处理 KV 获取接口
        if (path === "/api/getKV") {
            const key = url.searchParams.get("key");
            if (!key) {
                return new Response(JSON.stringify({ success: false, message: "缺少 key 参数" }), {
                    headers: { "Content-Type": "application/json" },
                });
            }
            const value = await env.NAV_KV.get(key);
            return new Response(JSON.stringify({ success: true, value }), {
                headers: { "Content-Type": "application/json" },
            });
        }

        // 处理 KV 保存接口
        if (path === "/api/saveKV" && request.method === "POST") {
            try {
                const body = await request.json();
                const { key, value } = body;
                if (!key || !value) {
                    return new Response(JSON.stringify({ success: false, message: "key 或 value 为空" }), {
                        headers: { "Content-Type": "application/json" },
                    });
                }
                await env.NAV_KV.put(key, value);
                return new Response(JSON.stringify({ success: true }), {
                    headers: { "Content-Type": "application/json" },
                });
            } catch (error) {
                return new Response(JSON.stringify({ success: false, message: error.message }), {
                    headers: { "Content-Type": "application/json" },
                });
            }
        }

        // 静态文件服务
        if (path === "/") {
            return fetch(new Request(url.origin + "/index.html", request));
        }
        return env.ASSETS.fetch(request);
    },
};