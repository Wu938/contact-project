const express = require('express');
const router = express.Router();
const pool = require('../db');

// 1. 添加联系人
router.post('/add', async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ msg: '姓名和电话号码不能为空' });
    }
    const [result] = await pool.execute(
      'INSERT INTO contacts (name, phone) VALUES (?, ?)',
      [name, phone]
    );
    res.status(201).json({
      msg: '联系人添加成功',
      contactId: result.insertId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ msg: '该电话号码已存在' });
    }
    res.status(500).json({ msg: '服务器错误', error: err.message });
  }
});

// 2. 查询所有联系人
router.get('/all', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ msg: '服务器错误', error: err.message });
  }
});

// 3. 查询单个联系人（用于修改前读取）
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM contacts WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: '联系人不存在' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ msg: '服务器错误', error: err.message });
  }
});

// 4. 修改联系人
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone } = req.body;
    // 先查询是否存在
    const [rows] = await pool.execute(
      'SELECT * FROM contacts WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: '联系人不存在' });
    }
    await pool.execute(
      'UPDATE contacts SET name = ?, phone = ? WHERE id = ?',
      [name, phone, id]
    );
    res.json({ msg: '联系人修改成功' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ msg: '该电话号码已存在' });
    }
    res.status(500).json({ msg: '服务器错误', error: err.message });
  }
});

// 5. 删除联系人
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM contacts WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: '联系人不存在' });
    }
    await pool.execute(
      'DELETE FROM contacts WHERE id = ?',
      [id]
    );
    res.json({ msg: '联系人删除成功' });
  } catch (err) {
    res.status(500).json({ msg: '服务器错误', error: err.message });
  }
});

module.exports = router;