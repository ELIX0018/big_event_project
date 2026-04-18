import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {path:'/login',component:()=>import('@/views/login/LoginPage.vue')},
    {path:'/',
     component:()=>import('@/views/layout/LayoutContainer.vue'),
     redirect:'/login',
     children:[
      {path:'/article/channel',component:()=>import('@/views/article/ArticleChannel.vue')},
      {path:'/article/manage',component:()=>import('@/views/article/ArticleManage.vue')},
      {path:'/user/avatar',component:()=>import('@/views/user/UserAvatar.vue')},
      {path:'/user/password',component:()=>import('@/views/user/UserPassword.vue')},
      {path:'/user/profile',component:()=>import('@/views/user/UserProfile.vue')}, 
     ],} ] 
})

export default router
