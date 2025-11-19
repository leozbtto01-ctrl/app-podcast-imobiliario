"use client"

import { useState, useEffect } from 'react'
import { Radio, Newspaper, Users, Settings, Play, Send, Trash2, UserPlus, Shield, Plus, Edit, Save, X, Calendar, Instagram, User, Lock, LogOut, LogIn, Mail, Phone, Briefcase, MapPin, Clock, ExternalLink, Ban, UserX } from 'lucide-react'

// Tipos
interface News {
  id: string
  title: string
  content: string
  date: string
  author: string
  image?: string
}

interface Message {
  id: string
  user: string
  message: string
  timestamp: string
}

interface UserAccount {
  id: string
  name: string
  email: string
  password: string
  role: 'admin' | 'moderator' | 'user'
  phone?: string
  bio?: string
  profession?: string
  location?: string
  avatar?: string
  banned?: boolean
  restricted?: boolean
}

interface LiveSchedule {
  id: string
  title: string
  date: string
  time: string
  description: string
  host: string
}

interface AppData {
  news: News[]
  messages: Message[]
  users: UserAccount[]
  liveUrl: string
  instagramUrl: string
  liveSchedules: LiveSchedule[]
}

export default function JoiCast() {
  const [activeTab, setActiveTab] = useState<'live' | 'news' | 'community' | 'settings'>('live')
  const [settingsTab, setSettingsTab] = useState<'live' | 'moderators' | 'schedule' | 'instagram' | 'profile' | 'account' | 'users'>('live')
  const [appData, setAppData] = useState<AppData>({
    news: [],
    messages: [],
    users: [
      { id: '1', name: 'Admin', email: 'admin@joicast.com', password: 'admin123', role: 'admin' }
    ],
    liveUrl: '',
    instagramUrl: '',
    liveSchedules: []
  })

  // Estados de autenticação
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [showRegister, setShowRegister] = useState(false)

  // Estados para formulários
  const [newMessage, setNewMessage] = useState('')
  const [newsForm, setNewsForm] = useState({ title: '', content: '', author: '' })
  const [liveUrlInput, setLiveUrlInput] = useState('')
  const [instagramUrlInput, setInstagramUrlInput] = useState('')
  const [editingNews, setEditingNews] = useState<string | null>(null)
  const [scheduleForm, setScheduleForm] = useState({ title: '', date: '', time: '', description: '', host: '' })
  const [editingSchedule, setEditingSchedule] = useState<string | null>(null)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', bio: '', profession: '', location: '' })

  // Carregar dados do Local Storage
  useEffect(() => {
    const stored = localStorage.getItem('joicast-data')
    if (stored) {
      try {
        const parsedData = JSON.parse(stored)
        setAppData({
          news: Array.isArray(parsedData.news) ? parsedData.news : [],
          messages: Array.isArray(parsedData.messages) ? parsedData.messages : [],
          users: Array.isArray(parsedData.users) && parsedData.users.length > 0 ? parsedData.users : [{ id: '1', name: 'Admin', email: 'admin@joicast.com', password: 'admin123', role: 'admin' }],
          liveUrl: parsedData.liveUrl || '',
          instagramUrl: parsedData.instagramUrl || '',
          liveSchedules: Array.isArray(parsedData.liveSchedules) ? parsedData.liveSchedules : []
        })
      } catch (e) {
        console.error('Erro ao carregar dados:', e)
      }
    }
    const storedUser = localStorage.getItem('joicast-current-user')
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser))
      } catch (e) {
        console.error('Erro ao carregar usuário:', e)
      }
    }
  }, [])

  // Salvar dados no Local Storage
  useEffect(() => {
    if (appData) {
      localStorage.setItem('joicast-data', JSON.stringify(appData))
    }
  }, [appData])

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('joicast-current-user', JSON.stringify(currentUser))
    } else {
      localStorage.removeItem('joicast-current-user')
    }
  }, [currentUser])

  // Funções de autenticação
  const handleLogin = () => {
    const users = appData?.users || []
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password)
    if (user) {
      if (user.banned) {
        alert('Sua conta foi banida. Entre em contato com o administrador.')
        return
      }
      setCurrentUser(user)
      setShowLogin(false)
      setLoginForm({ email: '', password: '' })
    } else {
      alert('Email ou senha incorretos')
    }
  }

  const handleRegister = () => {
    if (registerForm.password !== registerForm.confirmPassword) {
      alert('As senhas não coincidem')
      return
    }
    const users = appData?.users || []
    if (users.find(u => u.email === registerForm.email)) {
      alert('Este email já está cadastrado')
      return
    }
    const newUser: UserAccount = {
      id: Date.now().toString(),
      name: registerForm.name,
      email: registerForm.email,
      password: registerForm.password,
      role: 'user'
    }
    setAppData(prev => ({ ...prev, users: [...(prev?.users || []), newUser] }))
    setCurrentUser(newUser)
    setShowRegister(false)
    setRegisterForm({ name: '', email: '', password: '', confirmPassword: '' })
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setActiveTab('live')
  }

  const deleteAccount = () => {
    if (confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
      setAppData(prev => ({ ...prev, users: (prev?.users || []).filter(u => u.id !== currentUser?.id) }))
      handleLogout()
    }
  }

  const updateProfile = () => {
    if (currentUser) {
      const updatedUser = { ...currentUser, ...profileForm }
      setAppData(prev => ({
        ...prev,
        users: (prev?.users || []).map(u => u.id === currentUser.id ? updatedUser : u)
      }))
      setCurrentUser(updatedUser)
      alert('Perfil atualizado com sucesso!')
    }
  }

  // Verificações de permissão
  const isAdmin = currentUser?.role === 'admin'
  const isModerator = currentUser?.role === 'moderator' || isAdmin
  const canPostNews = isAdmin
  const canEditLiveUrl = isAdmin
  const canEditInstagram = isModerator

  // Funções de gerenciamento de usuários (Admin)
  const banUser = (userId: string) => {
    if (!isAdmin) return
    if (confirm('Tem certeza que deseja banir este usuário?')) {
      setAppData(prev => ({
        ...prev,
        users: (prev?.users || []).map(u => u.id === userId ? { ...u, banned: true } : u)
      }))
      alert('Usuário banido com sucesso!')
    }
  }

  const unbanUser = (userId: string) => {
    if (!isAdmin) return
    setAppData(prev => ({
      ...prev,
      users: (prev?.users || []).map(u => u.id === userId ? { ...u, banned: false } : u)
    }))
    alert('Banimento removido com sucesso!')
  }

  const restrictUser = (userId: string) => {
    if (!isAdmin) return
    if (confirm('Tem certeza que deseja restringir este usuário? Ele não poderá enviar mensagens na comunidade.')) {
      setAppData(prev => ({
        ...prev,
        users: (prev?.users || []).map(u => u.id === userId ? { ...u, restricted: true } : u)
      }))
      alert('Usuário restrito com sucesso!')
    }
  }

  const unrestrictUser = (userId: string) => {
    if (!isAdmin) return
    setAppData(prev => ({
      ...prev,
      users: (prev?.users || []).map(u => u.id === userId ? { ...u, restricted: false } : u)
    }))
    alert('Restrição removida com sucesso!')
  }

  const deleteUser = (userId: string) => {
    if (!isAdmin) return
    if (confirm('Tem certeza que deseja excluir este usuário permanentemente?')) {
      setAppData(prev => ({ ...prev, users: (prev?.users || []).filter(u => u.id !== userId) }))
      alert('Usuário excluído com sucesso!')
    }
  }

  // Funções de gerenciamento de notícias
  const addNews = () => {
    if (!canPostNews) {
      alert('Apenas administradores podem postar notícias')
      return
    }
    if (newsForm.title && newsForm.content && newsForm.author) {
      const newNews: News = {
        id: Date.now().toString(),
        ...newsForm,
        date: new Date().toLocaleDateString('pt-BR')
      }
      setAppData(prev => ({ ...prev, news: [newNews, ...(prev?.news || [])] }))
      setNewsForm({ title: '', content: '', author: '' })
    }
  }

  const updateNews = (id: string) => {
    if (!canPostNews) {
      alert('Apenas administradores podem editar notícias')
      return
    }
    setAppData(prev => ({
      ...prev,
      news: (prev?.news || []).map(n => n.id === id ? { ...n, ...newsForm } : n)
    }))
    setEditingNews(null)
    setNewsForm({ title: '', content: '', author: '' })
  }

  const deleteNews = (id: string) => {
    if (!canPostNews) {
      alert('Apenas administradores podem excluir notícias')
      return
    }
    setAppData(prev => ({ ...prev, news: (prev?.news || []).filter(n => n.id !== id) }))
  }

  const startEditNews = (news: News) => {
    if (!canPostNews) {
      alert('Apenas administradores podem editar notícias')
      return
    }
    setEditingNews(news.id)
    setNewsForm({ title: news.title, content: news.content, author: news.author })
  }

  // Funções de agendamento de lives
  const addSchedule = () => {
    if (!isAdmin) {
      alert('Apenas administradores podem agendar lives')
      return
    }
    if (scheduleForm.title && scheduleForm.date && scheduleForm.time) {
      const newSchedule: LiveSchedule = {
        id: Date.now().toString(),
        ...scheduleForm
      }
      setAppData(prev => ({ ...prev, liveSchedules: [...(prev?.liveSchedules || []), newSchedule] }))
      setScheduleForm({ title: '', date: '', time: '', description: '', host: '' })
    }
  }

  const updateSchedule = (id: string) => {
    if (!isAdmin) return
    setAppData(prev => ({
      ...prev,
      liveSchedules: (prev?.liveSchedules || []).map(s => s.id === id ? { ...s, ...scheduleForm } : s)
    }))
    setEditingSchedule(null)
    setScheduleForm({ title: '', date: '', time: '', description: '', host: '' })
  }

  const deleteSchedule = (id: string) => {
    if (!isAdmin) return
    setAppData(prev => ({ ...prev, liveSchedules: (prev?.liveSchedules || []).filter(s => s.id !== id) }))
  }

  const startEditSchedule = (schedule: LiveSchedule) => {
    setEditingSchedule(schedule.id)
    setScheduleForm(schedule)
  }

  // Funções de mensagens
  const sendMessage = () => {
    if (!currentUser) {
      alert('Faça login para enviar mensagens')
      return
    }
    if (currentUser.restricted) {
      alert('Você está restrito e não pode enviar mensagens.')
      return
    }
    if (newMessage) {
      const message: Message = {
        id: Date.now().toString(),
        user: currentUser.name,
        message: newMessage,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }
      setAppData(prev => ({ ...prev, messages: [...(prev?.messages || []), message] }))
      setNewMessage('')
    }
  }

  const deleteMessage = (id: string) => {
    if (!isModerator) return
    setAppData(prev => ({ ...prev, messages: (prev?.messages || []).filter(m => m.id !== id) }))
  }

  // Funções de configuração
  const saveLiveUrl = () => {
    if (!canEditLiveUrl) {
      alert('Apenas administradores podem alterar a URL da live')
      return
    }
    setAppData(prev => ({ ...prev, liveUrl: liveUrlInput }))
    alert('URL da live salva com sucesso!')
  }

  const saveInstagramUrl = () => {
    if (!canEditInstagram) {
      alert('Apenas moderadores podem alterar o link do Instagram')
      return
    }
    setAppData(prev => ({ ...prev, instagramUrl: instagramUrlInput }))
    alert('Link do Instagram salvo com sucesso!')
  }

  const promoteToModerator = (userId: string) => {
    if (!isAdmin) return
    setAppData(prev => ({
      ...prev,
      users: (prev?.users || []).map(u => u.id === userId ? { ...u, role: 'moderator' } : u)
    }))
  }

  const demoteFromModerator = (userId: string) => {
    if (!isAdmin) return
    setAppData(prev => ({
      ...prev,
      users: (prev?.users || []).map(u => u.id === userId ? { ...u, role: 'user' } : u)
    }))
  }

  useEffect(() => {
    if (currentUser && settingsTab === 'profile') {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        bio: currentUser.bio || '',
        profession: currentUser.profession || '',
        location: currentUser.location || ''
      })
    }
  }, [currentUser, settingsTab])

  // Garantir que appData sempre tenha valores válidos
  const safeAppData = {
    news: appData?.news || [],
    messages: appData?.messages || [],
    users: appData?.users || [],
    liveUrl: appData?.liveUrl || '',
    instagramUrl: appData?.instagramUrl || '',
    liveSchedules: appData?.liveSchedules || []
  }

  return (
    <div className="min-h-screen bg-[#f6f5fa]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#5743b2] to-[#2e2a5e] text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/7454e703-43cb-4bef-9f4b-1a6a6a17c8f6.png" 
                alt="Joi Cast Logo" 
                className="h-16 w-16 md:h-20 md:w-20 object-contain rounded-full bg-white/10 p-1"
              />
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Joi Cast</h1>
                <p className="text-sm text-[#cfe84f]">Podcast Imobiliário de Itapoá, SC</p>
              </div>
            </div>
            
            {/* User Menu */}
            <div className="flex items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="font-semibold">{currentUser.name}</p>
                    <p className="text-xs text-[#cfe84f] capitalize">{currentUser.role}</p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-[#cfe84f] to-[#eeb1f4] rounded-full flex items-center justify-center text-[#2e2a5e] font-bold">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Sair"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowLogin(true)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-medium transition-all flex items-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    Entrar
                  </button>
                  <button
                    onClick={() => setShowRegister(true)}
                    className="px-4 py-2 bg-[#cfe84f] text-[#2e2a5e] hover:bg-[#cfe84f]/90 rounded-lg font-medium transition-all"
                  >
                    Cadastrar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#2e2a5e]">Entrar</h2>
              <button onClick={() => setShowLogin(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <input
                type="password"
                placeholder="Senha"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <button
                onClick={handleLogin}
                className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all"
              >
                Entrar
              </button>
              <p className="text-center text-sm text-gray-600">
                Não tem conta?{' '}
                <button
                  onClick={() => {
                    setShowLogin(false)
                    setShowRegister(true)
                  }}
                  className="text-[#5743b2] font-semibold hover:underline"
                >
                  Cadastre-se
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#2e2a5e]">Criar Conta</h2>
              <button onClick={() => setShowRegister(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nome completo"
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <input
                type="password"
                placeholder="Senha"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <input
                type="password"
                placeholder="Confirmar senha"
                value={registerForm.confirmPassword}
                onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none"
              />
              <button
                onClick={handleRegister}
                className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all"
              >
                Criar Conta
              </button>
              <p className="text-center text-sm text-gray-600">
                Já tem conta?{' '}
                <button
                  onClick={() => {
                    setShowRegister(false)
                    setShowLogin(true)
                  }}
                  className="text-[#5743b2] font-semibold hover:underline"
                >
                  Entrar
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                activeTab === 'live'
                  ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                  : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
              }`}
            >
              <Play className="w-5 h-5" />
              <span>Ao Vivo</span>
            </button>
            <button
              onClick={() => setActiveTab('news')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                activeTab === 'news'
                  ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                  : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
              }`}
            >
              <Newspaper className="w-5 h-5" />
              <span>Notícias</span>
            </button>
            <button
              onClick={() => setActiveTab('community')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                activeTab === 'community'
                  ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                  : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Comunidade</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                  : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Configurações</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Live Tab */}
        {activeTab === 'live' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-[#5743b2] to-[#547ee4] p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Play className="w-6 h-6" />
                  Transmissão ao Vivo
                </h2>
              </div>
              <div className="p-6">
                {safeAppData.liveUrl ? (
                  <div className="aspect-video bg-black rounded-lg overflow-hidden">
                    <iframe
                      src={safeAppData.liveUrl}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-[#5743b2] to-[#2e2a5e] rounded-lg flex items-center justify-center">
                    <div className="text-center text-white p-8">
                      <Radio className="w-16 h-16 mx-auto mb-4 text-[#cfe84f]" />
                      <h3 className="text-2xl font-bold mb-2">Nenhuma transmissão ativa</h3>
                      <p className="text-gray-300">Aguarde a próxima live!</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Próximas Lives */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-[#5743b2]" />
                Próximas Lives Agendadas
              </h3>
              {safeAppData.liveSchedules.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhuma live agendada no momento</p>
              ) : (
                <div className="space-y-3">
                  {safeAppData.liveSchedules.map((schedule) => (
                    <div key={schedule.id} className="p-4 bg-[#f6f5fa] rounded-lg border-l-4 border-[#5743b2]">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-bold text-[#2e2a5e] mb-1">{schedule.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{schedule.description}</p>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {schedule.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {schedule.time}
                            </span>
                            {schedule.host && (
                              <span className="flex items-center gap-1">
                                <User className="w-4 h-4" />
                                {schedule.host}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instagram Button */}
            {safeAppData.instagramUrl && (
              <div className="bg-gradient-to-r from-[#f09433] via-[#e6683c] to-[#dc2743] rounded-2xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Instagram className="w-8 h-8" />
                    <div>
                      <h3 className="font-bold text-lg">Siga-nos no Instagram</h3>
                      <p className="text-sm text-white/80">Fique por dentro de tudo!</p>
                    </div>
                  </div>
                  <a
                    href={safeAppData.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-white text-[#dc2743] rounded-lg font-bold hover:bg-white/90 transition-all flex items-center gap-2"
                  >
                    Seguir
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Add News Form - Only for Admins */}
            {canPostNews && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                  <Plus className="w-6 h-6 text-[#5743b2]" />
                  {editingNews ? 'Editar Notícia' : 'Publicar Nova Notícia'}
                </h2>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Título da notícia"
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                  />
                  <textarea
                    placeholder="Conteúdo da notícia"
                    value={newsForm.content}
                    onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors resize-none"
                  />
                  <input
                    type="text"
                    placeholder="Autor"
                    value={newsForm.author}
                    onChange={(e) => setNewsForm({ ...newsForm, author: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                  />
                  <div className="flex gap-3">
                    {editingNews ? (
                      <>
                        <button
                          onClick={() => updateNews(editingNews)}
                          className="flex-1 bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <Save className="w-5 h-5" />
                          Salvar Alterações
                        </button>
                        <button
                          onClick={() => {
                            setEditingNews(null)
                            setNewsForm({ title: '', content: '', author: '' })
                          }}
                          className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all flex items-center gap-2"
                        >
                          <X className="w-5 h-5" />
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={addNews}
                        className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                      >
                        <Plus className="w-5 h-5" />
                        Publicar Notícia
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* News List */}
            <div className="space-y-4">
              {safeAppData.news.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                  <Newspaper className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg">Nenhuma notícia publicada ainda</p>
                </div>
              ) : (
                safeAppData.news.map((news) => (
                  <div key={news.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-bold text-[#2e2a5e] flex-1">{news.title}</h3>
                      {canPostNews && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditNews(news)}
                            className="p-2 text-[#547ee4] hover:bg-[#f6f5fa] rounded-lg transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => deleteNews(news.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-gray-700 mb-4 leading-relaxed">{news.content}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500 pt-3 border-t border-gray-100">
                      <span className="font-medium">Por {news.author}</span>
                      <span>{news.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Community Tab */}
        {activeTab === 'community' && (
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-[#547ee4] to-[#5743b2] p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Users className="w-6 h-6" />
                  Comunidade
                </h2>
              </div>
              
              {/* Messages */}
              <div className="p-6 h-96 overflow-y-auto space-y-3 bg-[#f6f5fa]">
                {safeAppData.messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-gray-500">Nenhuma mensagem ainda. Seja o primeiro a participar!</p>
                    </div>
                  </div>
                ) : (
                  safeAppData.messages.map((msg) => (
                    <div key={msg.id} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-[#5743b2] to-[#eeb1f4] rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {msg.user.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-[#2e2a5e]">{msg.user}</span>
                          <span className="text-xs text-gray-400">{msg.timestamp}</span>
                        </div>
                        {isModerator && (
                          <button
                            onClick={() => deleteMessage(msg.id)}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-gray-700 ml-10">{msg.message}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="p-6 bg-white border-t-2 border-gray-100">
                {currentUser ? (
                  currentUser.restricted ? (
                    <div className="text-center py-4">
                      <p className="text-red-500 font-medium">Você está restrito e não pode enviar mensagens.</p>
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Digite sua mensagem..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                      />
                      <button
                        onClick={sendMessage}
                        className="bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                      >
                        <Send className="w-5 h-5" />
                        Enviar
                      </button>
                    </div>
                  )
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 mb-3">Faça login para participar da comunidade</p>
                    <button
                      onClick={() => setShowLogin(true)}
                      className="px-6 py-2 bg-[#5743b2] text-white rounded-lg hover:bg-[#2e2a5e] transition-all"
                    >
                      Fazer Login
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-5xl mx-auto">
            {!currentUser ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Lock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">Acesso Restrito</h3>
                <p className="text-gray-500 mb-6">Faça login para acessar as configurações</p>
                <button
                  onClick={() => setShowLogin(true)}
                  className="px-6 py-3 bg-[#5743b2] text-white rounded-lg hover:bg-[#2e2a5e] transition-all"
                >
                  Fazer Login
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Settings Navigation */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="flex overflow-x-auto border-b">
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => setSettingsTab('live')}
                          className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                            settingsTab === 'live'
                              ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                              : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                          }`}
                        >
                          URL da Live
                        </button>
                        <button
                          onClick={() => setSettingsTab('schedule')}
                          className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                            settingsTab === 'schedule'
                              ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                              : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                          }`}
                        >
                          Agendamento
                        </button>
                        <button
                          onClick={() => setSettingsTab('moderators')}
                          className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                            settingsTab === 'moderators'
                              ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                              : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                          }`}
                        >
                          Moderadores
                        </button>
                        <button
                          onClick={() => setSettingsTab('users')}
                          className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                            settingsTab === 'users'
                              ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                              : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                          }`}
                        >
                          Usuários
                        </button>
                      </>
                    )}
                    {isModerator && (
                      <button
                        onClick={() => setSettingsTab('instagram')}
                        className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                          settingsTab === 'instagram'
                            ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                            : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                        }`}
                      >
                        Instagram
                      </button>
                    )}
                    <button
                      onClick={() => setSettingsTab('profile')}
                      className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                        settingsTab === 'profile'
                          ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                          : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                      }`}
                    >
                      Dados Pessoais
                    </button>
                    <button
                      onClick={() => setSettingsTab('account')}
                      className={`px-6 py-4 font-medium whitespace-nowrap transition-all ${
                        settingsTab === 'account'
                          ? 'text-[#5743b2] border-b-2 border-[#5743b2] bg-[#f6f5fa]'
                          : 'text-gray-600 hover:text-[#5743b2] hover:bg-gray-50'
                      }`}
                    >
                      Conta
                    </button>
                  </div>
                </div>

                {/* Live URL Settings */}
                {settingsTab === 'live' && isAdmin && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Play className="w-6 h-6 text-[#5743b2]" />
                      Configurar Transmissão ao Vivo
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          URL do YouTube (embed)
                        </label>
                        <input
                          type="text"
                          placeholder="https://www.youtube.com/embed/VIDEO_ID"
                          value={liveUrlInput}
                          onChange={(e) => setLiveUrlInput(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                        <p className="text-sm text-gray-500 mt-2">
                          Cole a URL de embed do YouTube. Exemplo: https://www.youtube.com/embed/dQw4w9WgXcQ
                        </p>
                      </div>
                      <button
                        onClick={saveLiveUrl}
                        className="bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        Salvar URL
                      </button>
                      {safeAppData.liveUrl && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm text-green-800">
                            ✓ URL configurada: {safeAppData.liveUrl}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Schedule Settings */}
                {settingsTab === 'schedule' && isAdmin && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-[#5743b2]" />
                      Agendamento de Lives
                    </h2>
                    
                    {/* Schedule Form */}
                    <div className="space-y-4 mb-6 p-4 bg-[#f6f5fa] rounded-lg">
                      <input
                        type="text"
                        placeholder="Título da live"
                        value={scheduleForm.title}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="date"
                          value={scheduleForm.date}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                        <input
                          type="time"
                          value={scheduleForm.time}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <textarea
                        placeholder="Descrição da live"
                        value={scheduleForm.description}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors resize-none"
                      />
                      <input
                        type="text"
                        placeholder="Apresentador"
                        value={scheduleForm.host}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, host: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                      />
                      <div className="flex gap-3">
                        {editingSchedule ? (
                          <>
                            <button
                              onClick={() => updateSchedule(editingSchedule)}
                              className="flex-1 bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                            >
                              <Save className="w-5 h-5" />
                              Salvar Alterações
                            </button>
                            <button
                              onClick={() => {
                                setEditingSchedule(null)
                                setScheduleForm({ title: '', date: '', time: '', description: '', host: '' })
                              }}
                              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={addSchedule}
                            className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                          >
                            <Plus className="w-5 h-5" />
                            Agendar Live
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Schedules List */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-700">Lives Agendadas</h3>
                      {safeAppData.liveSchedules.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                          <p>Nenhuma live agendada</p>
                        </div>
                      ) : (
                        safeAppData.liveSchedules.map((schedule) => (
                          <div key={schedule.id} className="p-4 bg-[#f6f5fa] rounded-lg border-l-4 border-[#5743b2]">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-[#2e2a5e]">{schedule.title}</h4>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => startEditSchedule(schedule)}
                                  className="p-2 text-[#547ee4] hover:bg-white rounded-lg transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deleteSchedule(schedule.id)}
                                  className="p-2 text-red-500 hover:bg-white rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{schedule.description}</p>
                            <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                              <span>{schedule.date}</span>
                              <span>{schedule.time}</span>
                              {schedule.host && <span>Com {schedule.host}</span>}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Instagram Settings */}
                {settingsTab === 'instagram' && isModerator && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Instagram className="w-6 h-6 text-[#5743b2]" />
                      Configurar Instagram
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          URL do Instagram
                        </label>
                        <input
                          type="text"
                          placeholder="https://instagram.com/joicast"
                          value={instagramUrlInput}
                          onChange={(e) => setInstagramUrlInput(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                        <p className="text-sm text-gray-500 mt-2">
                          Cole o link do perfil do Instagram
                        </p>
                      </div>
                      <button
                        onClick={saveInstagramUrl}
                        className="bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        Salvar Link
                      </button>
                      {safeAppData.instagramUrl && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm text-green-800">
                            ✓ Link configurado: {safeAppData.instagramUrl}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Moderators Settings */}
                {settingsTab === 'moderators' && isAdmin && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Shield className="w-6 h-6 text-[#5743b2]" />
                      Gerenciar Moderadores
                    </h2>
                    
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-700 mb-3">Usuários Cadastrados</h3>
                      {safeAppData.users.filter(u => u.id !== currentUser.id).length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                          <p>Nenhum outro usuário cadastrado</p>
                        </div>
                      ) : (
                        safeAppData.users.filter(u => u.id !== currentUser.id).map((user) => (
                          <div key={user.id} className="flex items-center justify-between p-4 bg-[#f6f5fa] rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-[#5743b2] to-[#547ee4] rounded-full flex items-center justify-center text-white font-bold">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-[#2e2a5e]">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  user.role === 'admin' ? 'bg-red-100 text-red-700' :
                                  user.role === 'moderator' ? 'bg-blue-100 text-blue-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {user.role === 'admin' ? 'Administrador' : user.role === 'moderator' ? 'Moderador' : 'Usuário'}
                                </span>
                              </div>
                            </div>
                            {user.role !== 'admin' && (
                              <button
                                onClick={() => user.role === 'moderator' ? demoteFromModerator(user.id) : promoteToModerator(user.id)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                  user.role === 'moderator'
                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                    : 'bg-[#5743b2] text-white hover:bg-[#2e2a5e]'
                                }`}
                              >
                                {user.role === 'moderator' ? 'Remover Moderador' : 'Tornar Moderador'}
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Users Management - Admin Only */}
                {settingsTab === 'users' && isAdmin && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Users className="w-6 h-6 text-[#5743b2]" />
                      Gerenciar Usuários
                    </h2>
                    
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600 mb-4">
                        Gerencie banimentos, restrições e exclusões de usuários cadastrados.
                      </p>
                      
                      {safeAppData.users.filter(u => u.id !== currentUser.id).length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                          <p>Nenhum outro usuário cadastrado</p>
                        </div>
                      ) : (
                        safeAppData.users.filter(u => u.id !== currentUser.id).map((user) => (
                          <div key={user.id} className="p-4 bg-[#f6f5fa] rounded-lg border-l-4 border-[#5743b2]">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-3 flex-1">
                                <div className="w-12 h-12 bg-gradient-to-br from-[#5743b2] to-[#547ee4] rounded-full flex items-center justify-center text-white font-bold">
                                  {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="font-semibold text-[#2e2a5e]">{user.name}</p>
                                    {user.banned && (
                                      <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                                        Banido
                                      </span>
                                    )}
                                    {user.restricted && (
                                      <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
                                        Restrito
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-500">{user.email}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-xs px-2 py-1 rounded-full ${
                                      user.role === 'admin' ? 'bg-red-100 text-red-700' :
                                      user.role === 'moderator' ? 'bg-blue-100 text-blue-700' :
                                      'bg-gray-100 text-gray-700'
                                    }`}>
                                      {user.role === 'admin' ? 'Administrador' : user.role === 'moderator' ? 'Moderador' : 'Usuário'}
                                    </span>
                                    {user.profession && (
                                      <span className="text-xs text-gray-500">• {user.profession}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {user.role !== 'admin' && (
                                <div className="flex flex-wrap gap-2">
                                  {user.banned ? (
                                    <button
                                      onClick={() => unbanUser(user.id)}
                                      className="px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-all flex items-center gap-1"
                                    >
                                      <Shield className="w-4 h-4" />
                                      Desbanir
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => banUser(user.id)}
                                      className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-all flex items-center gap-1"
                                    >
                                      <Ban className="w-4 h-4" />
                                      Banir
                                    </button>
                                  )}
                                  
                                  {user.restricted ? (
                                    <button
                                      onClick={() => unrestrictUser(user.id)}
                                      className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-all flex items-center gap-1"
                                    >
                                      <Shield className="w-4 h-4" />
                                      Liberar
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => restrictUser(user.id)}
                                      className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium hover:bg-orange-200 transition-all flex items-center gap-1"
                                    >
                                      <UserX className="w-4 h-4" />
                                      Restringir
                                    </button>
                                  )}
                                  
                                  <button
                                    onClick={() => deleteUser(user.id)}
                                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-all flex items-center gap-1"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Excluir
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">Informações sobre Ações</h4>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li><strong>Banir:</strong> Impede o usuário de fazer login no aplicativo</li>
                        <li><strong>Restringir:</strong> Permite login mas bloqueia envio de mensagens na comunidade</li>
                        <li><strong>Excluir:</strong> Remove permanentemente o usuário e todos seus dados</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Profile Settings */}
                {settingsTab === 'profile' && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <User className="w-6 h-6 text-[#5743b2]" />
                      Dados Pessoais
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nome Completo
                        </label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          Telefone
                        </label>
                        <input
                          type="tel"
                          placeholder="(00) 00000-0000"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          Profissão
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Corretor de Imóveis"
                          value={profileForm.profession}
                          onChange={(e) => setProfileForm({ ...profileForm, profession: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          Localização
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Itapoá, SC"
                          value={profileForm.location}
                          onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Biografia
                        </label>
                        <textarea
                          placeholder="Conte um pouco sobre você..."
                          value={profileForm.bio}
                          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                          rows={4}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#5743b2] focus:outline-none transition-colors resize-none"
                        />
                      </div>
                      <button
                        onClick={updateProfile}
                        className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        Salvar Alterações
                      </button>
                    </div>
                  </div>
                )}

                {/* Account Settings */}
                {settingsTab === 'account' && (
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-[#2e2a5e] mb-4 flex items-center gap-2">
                      <Lock className="w-6 h-6 text-[#5743b2]" />
                      Gerenciar Conta
                    </h2>
                    
                    <div className="space-y-6">
                      {/* Account Info */}
                      <div className="p-4 bg-[#f6f5fa] rounded-lg">
                        <h3 className="font-semibold text-gray-700 mb-3">Informações da Conta</h3>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Nome:</span> {currentUser.name}</p>
                          <p><span className="font-medium">Email:</span> {currentUser.email}</p>
                          <p><span className="font-medium">Tipo de conta:</span> <span className="capitalize">{currentUser.role === 'admin' ? 'Administrador' : currentUser.role === 'moderator' ? 'Moderador' : 'Usuário'}</span></p>
                        </div>
                      </div>

                      {/* Create New Account */}
                      <div className="p-4 border-2 border-[#5743b2] rounded-lg">
                        <h3 className="font-semibold text-[#2e2a5e] mb-2 flex items-center gap-2">
                          <UserPlus className="w-5 h-5" />
                          Criar Nova Conta
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Deseja criar uma conta adicional? Você será desconectado desta conta.
                        </p>
                        <button
                          onClick={() => {
                            handleLogout()
                            setShowRegister(true)
                          }}
                          className="w-full bg-[#5743b2] hover:bg-[#2e2a5e] text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <UserPlus className="w-5 h-5" />
                          Criar Nova Conta
                        </button>
                      </div>

                      {/* Delete Account */}
                      <div className="p-4 border-2 border-red-300 bg-red-50 rounded-lg">
                        <h3 className="font-semibold text-red-700 mb-2 flex items-center gap-2">
                          <Trash2 className="w-5 h-5" />
                          Excluir Conta
                        </h3>
                        <p className="text-sm text-red-600 mb-3">
                          Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão removidos.
                        </p>
                        <button
                          onClick={deleteAccount}
                          className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-5 h-5" />
                          Excluir Minha Conta
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#2e2a5e] text-white mt-12 py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <img 
              src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/7454e703-43cb-4bef-9f4b-1a6a6a17c8f6.png" 
              alt="Joi Cast Logo" 
              className="h-8 w-8 object-contain rounded-full bg-white/10 p-0.5"
            />
            <span className="font-bold text-lg">Joi Cast</span>
          </div>
          <p className="text-gray-300 text-sm">
            Podcast Imobiliário de Itapoá, SC
          </p>
          <p className="text-gray-400 text-xs mt-2">
            © 2024 Joi Cast. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  )
}
