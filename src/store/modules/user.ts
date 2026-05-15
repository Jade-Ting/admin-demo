import { defineStore } from 'pinia'
import { ref } from 'vue'

interface UserInfo {
  id: number
  username: string
  avatar: string
  roles: string[]
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo>({
    id: 0,
    username: '',
    avatar: '',
    roles: []
  })

  /** 设置 Token */
  const setToken = (val: string) => {
    token.value = val
    localStorage.setItem('token', val)
  }

  /** 获取用户信息 */
  const getUserInfo = async () => {
    // 模拟接口请求
    userInfo.value = {
      id: 1,
      username: 'Admin',
      avatar: '',
      roles: ['admin']
    }
    return userInfo.value
  }

  /** 登出 */
  const logout = () => {
    token.value = ''
    userInfo.value = { id: 0, username: '', avatar: '', roles: [] }
    localStorage.removeItem('token')
  }

  return {
    token,
    userInfo,
    setToken,
    getUserInfo,
    logout
  }
})
