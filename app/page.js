'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { filterQualifications } from '@/lib/qualifications'

export default function Home() {
  const [formData, setFormData] = useState({
    nickname: '',
    age: '',
    gender: '',
    blankPeriod: '',
    preferredCategory: '',
    maxBudget: '0'
  })
  
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [ageGroup, setAgeGroup] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const filteredQuals = filterQualifications(formData)
      setResults(filteredQuals)
      
      const { data: historyData, error: historyError } = await supabase
        .from('search_history')
        .insert([{
          nickname: formData.nickname || null,
          age: parseInt(formData.age),
          gender: formData.gender,
          blank_period: formData.blankPeriod,
          preferred_category: formData.preferredCategory,
          max_budget: parseInt(formData.maxBudget)
        }])
        .select()
      
      if (historyError) throw historyError
      
      if (historyData && historyData[0] && filteredQuals.length > 0) {
        const resultsToInsert = filteredQuals.map(qual => ({
          search_history_id: historyData[0].id,
          qualification_name: qual.name,
          qualification_type: qual.type,
          category: qual.category,
          price: qual.price,
          study_time: qual.study_time,
          note: qual.note,
          url: qual.url
        }))
        
        const { error: resultsError } = await supabase
          .from('search_results')
          .insert(resultsToInsert)
        
        if (resultsError) throw resultsError
      }
      
    } catch (error) {
      console.error('Error:', error)
      alert('エラーが発生しました: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAgeGroupChange = (e) => {
    const group = e.target.value
    setAgeGroup(group)
    setFormData({...formData, age: ''})
  }

  const getAgeOptions = () => {
    if (!ageGroup) return []
    const start = parseInt(ageGroup)
    const end = ageGroup === '50' ? 59 : start + 9
    return Array.from({length: end - start + 1}, (_, i) => start + i)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-600 border-b-2 border-gray-200 pb-4 mb-6">
          🧑‍💻 資格診断プロファイラー 
          <span className="text-lg text-gray-500 ml-2">IT-Career Path</span>
        </h1>
        
        <p className="text-gray-700 mb-8">
          あなたの条件に最適な資格を見つけ、キャリア形成をサポートします。
        </p>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              ニックネーム (任意):
            </label>
            <input
              type="text"
              value={formData.nickname}
              onChange={(e) => setFormData({...formData, nickname: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-md"
              placeholder="結果表示に使用されます"
              maxLength={15}
            />
          </div>

          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              あなたの年齢を選択してください:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <select
                value={ageGroup}
                onChange={handleAgeGroupChange}
                className="p-3 border border-gray-300 rounded-md"
                required
              >
                <option value="">--年代を選択--</option>
                <option value="20">20代</option>
                <option value="30">30代</option>
                <option value="40">40代</option>
                <option value="50">50代</option>
              </select>
              
              <select
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                className="p-3 border border-gray-300 rounded-md"
                required
                disabled={!ageGroup}
              >
                <option value="">--年を選択--</option>
                {getAgeOptions().map(age => (
                  <option key={age} value={age}>{age}歳</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              性別を選択してください:
            </label>
            <div className="flex gap-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="男性"
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  required
                  className="mr-2"
                />
                男性 (専業主夫)
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="女性"
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  required
                  className="mr-2"
                />
                女性 (専業主婦)
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="その他"
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  className="mr-2"
                />
                その他
              </label>
            </div>
          </div>

          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              希望する資格のジャンル:
            </label>
            <select
              value={formData.preferredCategory}
              onChange={(e) => setFormData({...formData, preferredCategory: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-md"
              required
            >
              <option value="">--選択してください--</option>
              <option value="ANY">--すべて--</option>
              <option value="再就職/安定">再就職・安定系 (医療・介護)</option>
              <option value="再就職/スキル">再就職・スキルアップ系 (事務・簿記)</option>
              <option value="在宅/クリエイティブ">在宅・クリエイティブ系 (デザイン、ライティング)</option>
              <option value="娯楽/趣味">娯楽・趣味系 (船舶・ソムリエ等)</option>
              <option value="生活/その他">生活・その他 (整理収納・フード等)</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              最終職歴からのブランク期間:
            </label>
            <select
              value={formData.blankPeriod}
              onChange={(e) => setFormData({...formData, blankPeriod: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-md"
              required
            >
              <option value="">--選択してください--</option>
              <option value="1年未満">1年未満</option>
              <option value="1年～3年">1年～3年</option>
              <option value="3年～5年">3年～5年</option>
              <option value="5年～10年">5年～10年</option>
              <option value="10年以上">10年以上</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block font-bold text-gray-700 mb-2">
              試験にかける予算 (試験料のみ):
            </label>
            <select
              value={formData.maxBudget}
              onChange={(e) => setFormData({...formData, maxBudget: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-md"
              required
            >
              <option value="0">--予算を気にしない--</option>
              <option value="5000">5,000円以下</option>
              <option value="10000">10,000円以下</option>
              <option value="20000">20,000円以下</option>
              <option value="30000">30,000円以下</option>
              <option value="50000">50,000円以下</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-md font-bold hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {loading ? '処理中...' : 'おすすめ資格を検索'}
          </button>
        </form>

        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              ✅ {formData.nickname ? `${formData.nickname}さんに` : 'あなたに'}おすすめ資格一覧
            </h2>
            <p className="text-gray-600 mb-6">
              クリックすると各資格の公式サイトへ移動します。
            </p>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-blue-600 text-white">
                    <th className="border p-3 text-left">ジャンル</th>
                    <th className="border p-3 text-left">資格名</th>
                    <th className="border p-3 text-left">分類</th>
                    <th className="border p-3 text-left">学習時間</th>
                    <th className="border p-3 text-left">おすすめ理由</th>
                    <th className="border p-3 text-left">試験料金</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((qual, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="border p-3">{qual.category}</td>
                      <td className="border p-3">
                        <a
                          href={qual.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 font-bold hover:underline"
                        >
                          {qual.name}
                        </a>
                      </td>
                      <td className="border p-3">{qual.type}</td>
                      <td className="border p-3">{qual.study_time}</td>
                      <td className="border p-3">{qual.note}</td>
                      <td className="border p-3">約 {qual.price.toLocaleString()} 円</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
