import { useState } from 'react';
import './Login.css';

export default function LoginPage({ onLogin }: { onLogin: (user: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [activeTab, setActiveTab] = useState<'account' | 'phone' | 'qr'>('account');
  const [phoneMode, setPhoneMode] = useState<'code' | 'password'>('code');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [loginMethod, setLoginMethod] = useState<string | null>(null);
  const [phoneCode, setPhoneCode] = useState('');
  const [phonePassword, setPhonePassword] = useState('');

  const handleLogin = () => {
    if (!agreed) return;
    if (activeTab === 'account' && username && password) {
      onLogin(username);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg-cover" />
      </div>
      <div className="login-content">
        <div className="login-pop">
          <div className="login-home">
            {/* Language selector */}
            <div className="lang-choose">
              <div className="lang-choose-main">
                <div className="lang-choose-left">
                  <svg width="30" height="28" viewBox="0 0 30 28" fill="none">
                    <path d="M0 28L30 28L30 0L25.4199 0C22.217 0 19.208 1.53415 17.3267 4.12627L0 28Z" fill="#565E66"/>
                  </svg>
                </div>
                <div className="lang-choose-right">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="white" strokeWidth="1.5"/>
                    <ellipse cx="7" cy="7" rx="3" ry="6" stroke="white" strokeWidth="1"/>
                    <line x1="1" y1="7" x2="13" y2="7" stroke="white" strokeWidth="1"/>
                  </svg>
                  <span>简体中文</span>
                  <svg width="10" height="5" viewBox="0 0 10 5" fill="white">
                    <path d="M5 5L0 0h10z"/>
                  </svg>
                </div>
              </div>
            </div>

            <div className="login-home-wrap">
              {/* Logo */}
              <div className="login-home-hd">
                <svg width="160" height="40" viewBox="0 0 160 40" fill="none">
                  <rect width="40" height="40" rx="8" fill="#3370ff"/>
                  <path d="M14 28V12h4.8c3.6 0 5.4 1.6 5.4 4.8 0 1.6-.7 2.9-2 3.7 1.6.7 2.4 2 2.4 3.9 0 3.2-1.8 4.8-5.4 4.8H14v-1.2zm3.6-9.6h1.4c2 0 3-1 3-3s-1-3-3-3h-1.4v6zm0 8.4h1.8c2 0 3-1 3-3s-1-3-3-3h-1.8v6z" fill="white"/>
                  <text x="50" y="28" fill="#1d2129" fontSize="20" fontWeight="700" fontFamily="sans-serif">iTalent</text>
                </svg>
              </div>

              {/* Tabs */}
              <div className="login-home-bd">
                <div className="phoenix-tabs">
                  <div className="phoenix-tabs-nav">
                    <button
                      className={`phoenix-tab ${activeTab === 'account' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('account')}
                    >账号登录</button>
                    <button
                      className={`phoenix-tab ${activeTab === 'phone' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('phone')}
                    >手机号登录</button>
                    <button
                      className={`phoenix-tab ${activeTab === 'qr' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('qr')}
                    >扫码登录</button>
                  </div>
                  <div className="phoenix-tabs-ink-bar" style={{
                    left: activeTab === 'account' ? '32px' : activeTab === 'phone' ? 'calc(33.33% + 32px)' : 'calc(66.66% + 32px)',
                    width: '16px'
                  }} />
                  <div className="phoenix-tabs-ink-bar-bottom" />
                </div>

                {/* Account Login Form */}
                {activeTab === 'account' && (
                  <div className="login-account">
                    <div className="login-form-item">
                      <div className="login-form-wrap">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{padding: '0 10px 0 5px', minWidth: 20}}>
                          <path fill="#83898F" fillRule="evenodd" d="M2 4.5v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-11a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1Zm1.5 1.762V5h13v1.262l-6.412 2.904q-.088.033-.176 0L3.5 6.262Zm0 1.601V15h13V7.863l-5.886 2.708q-.614.23-1.228 0L3.5 7.863Z"/>
                        </svg>
                        <input
                          type="text"
                          placeholder="邮箱/手机号/用户名"
                          value={username}
                          onChange={e => setUsername(e.target.value)}
                          onKeyDown={handleKeyDown}
                        />
                      </div>
                      <div className="login-form-line login-form-line-active" />
                    </div>

                    <div className="login-form-item">
                      <div className="login-form-wrap">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{padding: '0 10px 0 5px', minWidth: 20}}>
                          <path fill="#83898F" fillRule="evenodd" d="M2.5 17V8a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Zm13.5-.5H4v-8h12v8Z"/>
                          <path fill="#83898F" d="M9 14v-3a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0Z"/>
                          <path fill="#83898F" fillRule="evenodd" d="M5.854 5.498Q5.5 6.335 5.5 7.25H7q0-1.243.879-2.121Q8.757 4.25 10 4.25q1.243 0 2.121.879Q13 6.007 13 7.25h1.5q0-.915-.354-1.752-.342-.808-.964-1.43-.622-.622-1.43-.964Q10.915 2.75 10 2.75t-1.752.354q-.808.342-1.43.964-.622.622-.964 1.43Z"/>
                        </svg>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="密码"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          onKeyDown={handleKeyDown}
                        />
                        <span onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer', padding: '0 8px', fontSize: 12, color: 'var(--text-muted)', userSelect: 'none', whiteSpace: 'nowrap' }}>
                          {showPassword ? '隐藏' : '显示'}
                        </span>
                      </div>
                      <div className="login-form-line" />
                    </div>

                    <div className="login-account-operate">
                      <div />
                      <div className="login-account-right">
                        <a href="#" className="forget-link">忘记密码</a>
                        <a href="#" className="faq-link">常见问题</a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Phone Login Form */}
                {activeTab === 'phone' && (
                  <div className="login-phone">
                    <div className="login-form-item">
                      <div className="login-form-wrap">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{padding: '0 10px 0 5px', minWidth: 20}}>
                          <path fill="#83898F" fillRule="evenodd" d="M3.75 3.6v12.8q0 .663.458 1.131.457.469 1.104.469h9.375q.648 0 1.105-.469.458-.468.458-1.131V3.6q0-.663-.458-1.131Q15.335 2 14.688 2H5.312q-.647 0-1.104.469-.458.468-.458 1.131Zm1.405 12.962q-.066-.067-.066-.162V3.6q0-.095.066-.162.065-.067.157-.067h9.375q.093 0 .158.067.066.067.066.162v12.8q0 .095-.066.162-.065.067-.158.067H5.313q-.093 0-.158-.067Z"/>
                          <path fill="#83898F" d="M11.5 15.25h-3v-1.5h3v1.5Z"/>
                        </svg>
                        <div className="phone-input-wrapper">
                          <div className="phone-prefix-select">
                            <span>+86</span>
                            <svg width="16" height="16" viewBox="0 0 14 14" fill="#83898F">
                              <path d="M7 10L2 5h10z"/>
                            </svg>
                          </div>
                          <input
                            type="text"
                            placeholder="请输入手机号"
                            value={phoneNumber}
                            onChange={e => setPhoneNumber(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="login-form-line" />
                    </div>

                    {phoneMode === 'code' ? (
                      <div className="login-form-item">
                        <div className="login-form-wrap">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{padding: '0 10px 0 5px', minWidth: 20}}>
                            <path fill="#83898F" fillRule="evenodd" d="M3.19 12.959a.982.982 0 0 1-.19-.584V5.62a1 1 0 0 1 .613-.922l6-2.519a1 1 0 0 1 .774 0l6 2.52A1 1 0 0 1 17 5.62v6.755c0 .21-.066.415-.19.584-1.655 2.243-3.31 3.618-3.5 3.618s-1.845-1.375-3.5-3.618Z"/>
                            <path fill="#83898F" d="M7.591 9.436L6.53 10.497a.75.75 0 1 0 1.061 1.061l1.591 1.59 3.359-3.358a.75.75 0 0 0-1.06-1.06L9.89 12.442l-2.3-2.3Z"/>
                          </svg>
                          <input type="text" placeholder="验证码" maxLength={6} value={phoneCode} onChange={e => setPhoneCode(e.target.value)} />
                          <button className="get-code-btn" onClick={() => setCodeSent(true)}>{codeSent ? '已发送' : '获取验证码'}</button>
                        </div>
                        <div className="login-form-line" />
                      </div>
                    ) : (
                      <div className="login-form-item">
                        <div className="login-form-wrap">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{padding: '0 10px 0 5px', minWidth: 20}}>
                            <path fill="#83898F" fillRule="evenodd" d="M2.5 17V8a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Zm13.5-.5H4v-8h12v8Z"/>
                            <path fill="#83898F" d="M9 14v-3a1 1 0 1 1 2 0v3a1 1 0 0 1-2 0Z"/>
                          </svg>
                          <input type="password" placeholder="密码" value={phonePassword} onChange={e => setPhonePassword(e.target.value)} />
                        </div>
                        <div className="login-form-line" />
                      </div>
                    )}

                    <div className="phone-switch-row">
                      <span className="phone-switch-link" onClick={() => setPhoneMode(phoneMode === 'code' ? 'password' : 'code')}>
                        切换到{phoneMode === 'code' ? '密码' : '验证码'}验证
                      </span>
                    </div>
                  </div>
                )}

                {/* QR Code Login */}
                {activeTab === 'qr' && (
                  <div className="login-qr">
                    <div className="qr-code-box">
                      <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
                        <rect width="140" height="140" rx="8" fill="#f5f6f7"/>
                        <rect x="10" y="10" width="45" height="45" rx="6" fill="#e5e6eb"/>
                        <rect x="85" y="10" width="45" height="45" rx="6" fill="#e5e6eb"/>
                        <rect x="10" y="85" width="45" height="45" rx="6" fill="#e5e6eb"/>
                        <rect x="85" y="85" width="45" height="45" rx="6" fill="#e5e6eb"/>
                      </svg>
                    </div>
                    <p className="qr-tip">请使用企业微信扫码登录</p>
                  </div>
                )}

                {/* Login Button */}
                <div className="login-home-ft">
                  <button className="login-submit-btn" onClick={handleLogin} disabled={!agreed}>
                    登录
                  </button>
                </div>

                {/* Agreement Checkbox */}
                <div className="login-protocol">
                  <label className="phoenix-checkbox">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={e => setAgreed(e.target.checked)}
                    />
                    <span className="phoenix-checkbox-real" />
                  </label>
                  <span className="protocol-text">
                    同意
                    <a href="#" target="_blank">《隐私政策》</a>
                    <a href="#" target="_blank">《用户服务协议》</a>
                  </span>
                </div>

                {/* More Login Methods */}
                <div className="sso-login">
                  <div className="sso-login-lint">
                    <div className="sso-login-line" />
                    <div className="sso-login-label">更多方式</div>
                    <div className="sso-login-line" />
                  </div>
                  <div className="sso-login-btn">
                    <span className="sso-btn" onClick={() => setLoginMethod('sso')}>{loginMethod === 'sso' ? 'SSO登录 ✓' : 'SSO登录'}</span>
                    <span className="sso-btn" onClick={() => setLoginMethod('corp')}>{loginMethod === 'corp' ? '企业编码登录 ✓' : '企业编码登录'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="login-ft">
          <span>©2002-2026 北京北森云计算股份有限公司版权所有</span>
          <span className="login-ft-sep">&nbsp;</span>
          <a href="http://beian.miit.gov.cn" target="_blank">京ICP备05051632号-27</a>
          <span className="login-ft-sep">&nbsp;</span>
          <a href="http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=11010802032029" target="_blank">京公网安备11010802032029号</a>
        </div>
      </div>
    </div>
  );
}
