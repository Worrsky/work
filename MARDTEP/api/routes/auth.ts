import { Router, type Request, type Response } from 'express'
import { pools } from '../db'
import { generateToken, hashPassword, comparePassword } from '../auth'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, major, school, grade } = req.body ?? {}
  if (!name || !email || !password) {
    res.json({ ok: false, error: '姓名、邮箱、密码不能为空' })
    return
  }
  try {
    const [existing] = await pools.auth.query('SELECT id FROM student WHERE email = ?', [email])
    if ((existing as any[]).length > 0) {
      res.json({ ok: false, error: '邮箱已被注册' })
      return
    }
    const id = uuidv4()
    const hashedPassword = await hashPassword(password)
    await pools.auth.query(
      'INSERT INTO student (id, name, email, password, major, school, grade, level) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
      [id, name, email, hashedPassword, major, school, grade]
    )
    await pools.auth.query(
      'INSERT INTO training_stats (id, student_id) VALUES (?, ?)',
      [uuidv4(), id]
    )
    const token = generateToken(id)
    res.json({ ok: true, data: { id, name, email, token } })
  } catch (err) {
    console.error('[DB] register error:', err)
    res.json({ ok: false, error: '注册失败' })
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body ?? {}
  if (!email || !password) {
    res.json({ ok: false, error: '邮箱和密码不能为空' })
    return
  }
  try {
    const [rows] = await pools.auth.query('SELECT * FROM student WHERE email = ?', [email])
    const student = (rows as any[])[0]
    if (!student) {
      res.json({ ok: false, error: '邮箱或密码错误' })
      return
    }
    if (student.status !== undefined && student.status !== 1) {
      res.json({ ok: false, error: '账号已被禁用' })
      return
    }
    const isValid = await comparePassword(password, student.password)
    if (!isValid) {
      res.json({ ok: false, error: '邮箱或密码错误' })
      return
    }
    const token = generateToken(student.id)
    res.json({ ok: true, data: { id: student.id, name: student.name, email: student.email, token } })
  } catch (err) {
    console.error('[DB] login error:', err)
    res.json({ ok: false, error: '登录失败' })
  }
})

router.post('/logout', async (_req: Request, res: Response): Promise<void> => {
  res.json({ ok: true, message: '退出登录成功' })
})

export default router
