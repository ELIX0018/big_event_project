<script setup>
import { 
    UserFilled, 
    Management, 
    Crop, 
    EditPen, 
    CaretBottom, 
    Lock, 
    User, 
    SwitchButton,
    Promotion
} from '@element-plus/icons-vue';
import { onMounted } from 'vue';
import avatar from '@/assets/default.png';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores';


const userStore = useUserStore();
const router = useRouter();
const handleCommand = (command) => {
    if (command === 'logout') {
        alert('退出成功！');
        router.push('/login');
    } else {
        router.push(`/user/${command}`);
    }
};
onMounted(() => {
    userStore.getUser()
});
</script>

<template>
    <el-container class="layout-container">
        <el-aside class="side" width="200px">
            <div class="el-aside__logo"></div>
            <el-menu
            active-text-color="#ffd04b"
            background-color="#232323"
            text-color="#fff"
            :default-active="$route.path"
            router
            >
                <el-menu-item index="/article/channel">
                    <el-icon><Management /></el-icon>
                    <span>文章分类</span>
                </el-menu-item>
                <el-menu-item index="/article/manage">
                    <el-icon><Promotion /></el-icon>
                    <span>文章管理</span>
                </el-menu-item>

                <el-sub-menu index="/user">
                    <template #title>
                        <el-icon><UserFilled /></el-icon>
                        <span>个人中心</span>
                    </template>

                    <el-menu-item index="/user/profile">
                        <el-icon><User /></el-icon>
                        <span>基本资料</span>
                    </el-menu-item>
                    <el-menu-item index="/user/avatar">
                        <el-icon><Crop /></el-icon>
                        <span>更换头像</span>
                    </el-menu-item>
                    <el-menu-item index="/user/password">
                        <el-icon><EditPen /></el-icon>
                        <span>重置密码</span>
                    </el-menu-item>
                </el-sub-menu>
            </el-menu>

        </el-aside>
        <el-container>
            <el-header class="header">
                <div>前端程序员：<strong>{{ userStore.user.nickname||userStore.user.username }}</strong></div>
                <el-dropdown
                placement="bottom-end"
                @command="handleCommand"
                >
                    <span class="el-dropdown__box">
                        <el-avatar :src="userStore.user.userPic||avatar"></el-avatar>
                        <el-icon><CaretBottom /></el-icon>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item command="profile" :icon="User">基本资料</el-dropdown-item>
                            <el-dropdown-item command="avatar" :icon="Crop">更换头像</el-dropdown-item>
                            <el-dropdown-item command="password" :icon="Lock">重置密码</el-dropdown-item>
                            <el-dropdown-item command="logout" :icon="SwitchButton">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </el-header>

            <el-main class="main">
                <router-view />
            </el-main>
            <el-footer class="footer">大事件 @2025 Created by 前端程序员</el-footer>  
        </el-container>
    </el-container>
</template>

<style lang="scss" scoped>
.layout-container {
    height: 100vh;
    overflow: hidden;
}

.side {
    background-color: #232323;
    height: 100%;
    .el-aside__logo {
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-bottom: 1px solid #333;
        h1 {
            color: #fff;
            font-size: 18px;
            margin: 0;
        }
    }
    .el-menu {
        border-right: none;
    }
}

.header {
    background-color: #fff;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    .user-info {
        color: #333;
    }
    .el-dropdown__box {
        display: flex;
        align-items: center;
    }
    .mr-2 {
        margin-right: 8px;
    }
    .cursor-pointer {
        cursor: pointer;
    }
}

.main {
    padding: 20px;
    overflow-y: auto;
    background-color: #f5f7fa;
    flex: 1;
}

.footer {
    text-align: center;
    padding: 10px 0;
    color: #666;
    border-top: 1px solid #e5e7eb;
}

// 修复图标垂直居中问题
:deep(.el-menu-item .el-icon),
:deep(.el-sub-menu__title .el-icon) {
    margin-right: 8px;
    vertical-align: middle;
}
</style>
