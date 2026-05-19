import { useState, useEffect, useRef } from 'react';
// @ts-expect-error
import QRCode from 'qrcode';
import { authApi } from '../../api/client';
import './Login.css';

type Lang = 'zh' | 'en';

const LANG_LABELS: Record<Lang, string> = { zh: '简体中文', en: 'English' };

const I18N: Record<string, Record<Lang, string>> = {
  accountLogin: { zh: '账号登录', en: 'Account' },
  phoneLogin: { zh: '手机号登录', en: 'Phone' },
  qrLogin: { zh: '扫码登录', en: 'QR Code' },
  usernamePlaceholder: { zh: '邮箱/手机号/用户名', en: 'Email/Phone/Username' },
  passwordPlaceholder: { zh: '密码', en: 'Password' },
  login: { zh: '登录', en: 'Login' },
  loggingIn: { zh: '登录中...', en: 'Logging in...' },
  forgetPassword: { zh: '忘记密码', en: 'Forgot Password' },
  faq: { zh: '常见问题', en: 'FAQ' },
  sessionExpired: { zh: '登录已过期，请重新登录', en: 'Session expired, please login again' },
  agree: { zh: '同意', en: 'Agree' },
  privacy: { zh: '《隐私政策》', en: 'Privacy Policy' },
  terms: { zh: '《用户服务协议》', en: 'Terms of Service' },
  moreMethods: { zh: '更多方式', en: 'More Methods' },
  ssoLogin: { zh: 'SSO登录', en: 'SSO Login' },
  corpLogin: { zh: '企业编码登录', en: 'Enterprise Login' },
  qrTip: { zh: '请使用企业微信扫码登录', en: 'Scan with WeCom to login' },
  getCode: { zh: '获取验证码', en: 'Get Code' },
  resent: { zh: 's后重发', en: 's retry' },
  sent: { zh: '已发送', en: 'Sent' },
  show: { zh: '显示', en: 'Show' },
  hide: { zh: '隐藏', en: 'Hide' },
  phonePlaceholder: { zh: '请输入手机号', en: 'Enter phone number' },
  smsCodePlaceholder: { zh: '验证码', en: 'SMS Code' },
  switchToPassword: { zh: '切换到密码验证', en: 'Switch to Password' },
  switchToCode: { zh: '切换到验证码验证', en: 'Switch to Code' },
  ssoPlaceholder: { zh: '请输入SSO域名/URL', en: 'Enter SSO domain/URL' },
  ssoGo: { zh: '前往', en: 'Go' },
  corpPlaceholder: { zh: '请输入企业编码', en: 'Enter Enterprise Code' },
  corpValidate: { zh: '验证', en: 'Validate' },
  rememberMe: { zh: '记住我', en: 'Remember me' },
  pwResetAlert: { zh: '请联系 HR 管理员重置密码', en: 'Please contact HR admin to reset password' },
  faqAlert: { zh: '常见问题页面开发中', en: 'FAQ page is under development' },
  privacyAlert: { zh: '隐私政策页面开发中', en: 'Privacy policy page is under development' },
  termsAlert: { zh: '用户服务协议页面开发中', en: 'Terms of service page is under development' },
};

export default function LoginPage({ onLogin, sessionExpired }: { onLogin: (user: string) => void; sessionExpired?: boolean }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [activeTab, setActiveTab] = useState<'account' | 'phone' | 'qr'>('account');
  const [phoneMode, setPhoneMode] = useState<'code' | 'password'>('code');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+86');
  const [showPassword, setShowPassword] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loginMethod, setLoginMethod] = useState<string | null>(null);
  const [ssoDomain, setSsoDomain] = useState('');
  const [enterpriseCode, setEnterpriseCode] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [phonePassword, setPhonePassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  // Modal states for link handlers
  const [showPwResetModal, setShowPwResetModal] = useState(false);
  const [pwResetEmail, setPwResetEmail] = useState('');
  const [pwResetSent, setPwResetSent] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [legalType, setLegalType] = useState<'privacy' | 'terms'>('privacy');
  const [language, setLanguage] = useState<Lang>(() => {
    try { return (localStorage.getItem('italent_lang') as Lang) || 'zh'; } catch { return 'zh'; }
  });
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const t = (key: string) => I18N[key]?.[language] ?? key;

  // QR code generation
  useEffect(() => {
    if (activeTab === 'qr' && !qrDataUrl) {
      const qrUrl = `${window.location.origin}/login?qr=1`;
      QRCode.toDataURL(qrUrl, { width: 200, margin: 1, color: { dark: '#1d2129', light: '#ffffff' } })
        .then(setQrDataUrl)
        .catch(() => {});
    }
  }, [activeTab, qrDataUrl]);

  // SMS countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { setCodeSent(false); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Close language dropdown on outside click
  useEffect(() => {
    if (!showLangDropdown) return;
    const handleClick = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setShowLangDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showLangDropdown]);

  const handleSendSms = async () => {
    if (!phoneNumber || countdown > 0) return;
    try {
      await authApi.sendSms(phoneNumber);
      setCodeSent(true);
      setCountdown(60);
      setError('');
    } catch (e: any) {
      setError(e.message || '发送验证码失败');
    }
  };

  const handleLogin = async () => {
    if (!agreed) return;
    if (activeTab === 'account' && username && password) {
      setLoading(true);
      setError('');
      try {
        const res = await authApi.login(username, password);
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('italent_token', res.token);
        storage.setItem('italent_user', res.username);
        localStorage.setItem('italent_remember', String(rememberMe));
        onLogin(username);
      } catch (e: any) {
        setError(e.message || '登录失败');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  const modalOverlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
  const modalContentStyle: React.CSSProperties = { background: '#fff', borderRadius: 8, width: 400, maxHeight: '80vh', overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.12)' };
  const modalCloseBtnStyle: React.CSSProperties = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' };
  const modalPrimaryBtnStyle: React.CSSProperties = { padding: '8px 20px', background: '#3370ff', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' };
  const modalCancelBtnStyle: React.CSSProperties = { padding: '8px 20px', background: '#fff', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg-cover" />
      </div>
      <div className="login-content">
        <div className="login-pop">
          <div className="login-home">
            {/* Language selector */}
            <div className="lang-choose" ref={langDropdownRef}>
              <div className="lang-choose-main">
                <div className="lang-choose-left">
                  <svg width="30" height="28" viewBox="0 0 30 28" fill="none">
                    <path d="M0 28L30 28L30 0L25.4199 0C22.217 0 19.208 1.53415 17.3267 4.12627L0 28Z" fill="#565E66"/>
                  </svg>
                </div>
                <div className="lang-choose-right" onClick={() => setShowLangDropdown(!showLangDropdown)}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="white" strokeWidth="1.5"/>
                    <ellipse cx="7" cy="7" rx="3" ry="6" stroke="white" strokeWidth="1"/>
                    <line x1="1" y1="7" x2="13" y2="7" stroke="white" strokeWidth="1"/>
                  </svg>
                  <span>{LANG_LABELS[language]}</span>
                  <svg width="10" height="5" viewBox="0 0 10 5" fill="white">
                    <path d="M5 5L0 0h10z"/>
                  </svg>
                </div>
              </div>
              {showLangDropdown && (
                <div className="lang-dropdown">
                  {(['zh', 'en'] as Lang[]).map(lang => (
                    <div
                      key={lang}
                      className={`lang-dropdown-item ${language === lang ? 'lang-dropdown-item-active' : ''}`}
                      onClick={() => {
                        setLanguage(lang);
                        setShowLangDropdown(false);
                        try { localStorage.setItem('italent_lang', lang); } catch {}
                      }}
                    >
                      <span>{LANG_LABELS[lang]}</span>
                      {language === lang && (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M3 7.5l2.5 2.5 5-5" stroke="#3370ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="login-home-wrap">
              {/* Session expired banner */}
              {sessionExpired && (
                <div style={{
                  padding: '10px 16px', background: '#fff7e6', border: '1px solid #ffd591',
                  borderRadius: 6, color: '#d46b08', fontSize: 14, marginBottom: 16,
                  display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#d46b08"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                  {t('sessionExpired')}
                </div>
              )}

              {/* Logo */}
              <div className="login-home-hd">
                <svg width="200" height="44" viewBox="0 0 200 44" fill="none">
                  <rect width="36" height="36" rx="6" fill="#3370ff"/>
                  <path d="M12 26V10h4.8c3.6 0 5.4 1.6 5.4 4.8 0 1.6-.7 2.9-2 3.7 1.6.7 2.4 2 2.4 3.9 0 3.2-1.8 4.8-5.4 4.8H12v-1.2zm3.6-9.6h1.4c2 0 3-1 3-3s-1-3-3-3h-1.4v6zm0 8.4h1.8c2 0 3-1 3-3s-1-3-3-3h-1.8v6z" fill="white"/>
                  <text x="48" y="27" fill="#86909c" fontSize="20" fontWeight="300" fontFamily="sans-serif" fontStyle="italic">iTalent</text>
                </svg>
              </div>

              {/* Tabs */}
              <div className="login-home-bd">
                <div className="phoenix-tabs">
                  <div className="phoenix-tabs-nav">
                    <button
                      className={`phoenix-tab ${activeTab === 'account' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('account')}
                    >{t('accountLogin')}</button>
                    <button
                      className={`phoenix-tab ${activeTab === 'phone' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('phone')}
                    >{t('phoneLogin')}</button>
                    <button
                      className={`phoenix-tab ${activeTab === 'qr' ? 'phoenix-tab-active' : ''}`}
                      onClick={() => setActiveTab('qr')}
                    >{t('qrLogin')}</button>
                  </div>
                  <div className="phoenix-tabs-ink-bar" style={{
                    left: `calc(${(() => { const idx = activeTab === 'account' ? 0 : activeTab === 'phone' ? 1 : 2; return (idx * 100 / 3 + 100 / 6).toFixed(2); })()}% - 8px)`,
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
                          placeholder={t('usernamePlaceholder')}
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
                          placeholder={t('passwordPlaceholder')}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          onKeyDown={handleKeyDown}
                        />
                        <span onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer', padding: '0 8px', fontSize: 12, color: 'var(--text-muted)', userSelect: 'none', whiteSpace: 'nowrap' }}>
                          {showPassword ? t('hide') : t('show')}
                        </span>
                      </div>
                      <div className="login-form-line" />
                    </div>

                    <div className="login-account-operate">
                      <label className="phoenix-checkbox remember-me-checkbox">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={e => setRememberMe(e.target.checked)}
                        />
                        <span className="phoenix-checkbox-real" />
                        <span className="remember-me-label">{t('rememberMe')}</span>
                      </label>
                      <div className="login-account-right">
                        <a href="#" className="forget-link" onClick={e => { e.preventDefault(); setPwResetEmail(''); setPwResetSent(false); setShowPwResetModal(true); }}>{t('forgetPassword')}</a>
                        <a href="#" className="faq-link" onClick={e => { e.preventDefault(); setShowFaqModal(true); }}>{t('faq')}</a>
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
                            <select
                              value={countryCode}
                              onChange={e => setCountryCode(e.target.value)}
                              style={{
                                border: 'none', outline: 'none', background: 'transparent',
                                fontSize: 14, color: '#4e5969', cursor: 'pointer',
                                fontFamily: 'inherit', padding: 0,
                              }}
                            >
                              <option value="+86">+86 中国</option>
                              <option value="+852">+852 香港</option>
                              <option value="+886">+886 台湾</option>
                              <option value="+853">+853 澳门</option>
                              <option value="+1">+1 美国</option>
                            </select>
                          </div>
                          <input
                            type="text"
                            placeholder={t('phonePlaceholder')}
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
                          <input type="text" placeholder={t('smsCodePlaceholder')} maxLength={6} value={phoneCode} onChange={e => setPhoneCode(e.target.value)} />
                          <button className="get-code-btn" disabled={countdown > 0} onClick={handleSendSms}>
                            {countdown > 0 ? `${countdown}${t('resent')}` : codeSent ? t('sent') : t('getCode')}
                          </button>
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
                          <input type="password" placeholder={t('passwordPlaceholder')} value={phonePassword} onChange={e => setPhonePassword(e.target.value)} />
                        </div>
                        <div className="login-form-line" />
                      </div>
                    )}

                    <div className="phone-switch-row">
                      <span className="phone-switch-link" onClick={() => setPhoneMode(phoneMode === 'code' ? 'password' : 'code')}>
                        {phoneMode === 'code' ? t('switchToPassword') : t('switchToCode')}
                      </span>
                    </div>
                  </div>
                )}

                {/* QR Code Login */}
                {activeTab === 'qr' && (
                  <div className="login-qr">
                    <div className="qr-code-box">
                      {qrDataUrl ? (
                        <img src={qrDataUrl} alt="QR Code" className="qr-code-img" />
                      ) : (
                        <div className="qr-placeholder">
                          <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
                            <rect width="140" height="140" rx="8" fill="#f5f6f7"/>
                            <rect x="10" y="10" width="45" height="45" rx="6" fill="#e5e6eb"/>
                            <rect x="85" y="10" width="45" height="45" rx="6" fill="#e5e6eb"/>
                            <rect x="10" y="85" width="45" height="45" rx="6" fill="#e5e6eb"/>
                            <rect x="85" y="85" width="45" height="45" rx="6" fill="#e5e6eb"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    <p className="qr-tip">{t('qrTip')}</p>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div style={{
                    padding: '8px 12px', background: '#fff2f0', border: '1px solid #ffccc7',
                    borderRadius: 6, color: 'var(--danger)', fontSize: 13, marginTop: 10,
                    display: 'flex', alignItems: 'center', gap: 6
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#f53f3f"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                    {error}
                  </div>
                )}

                {/* Login Button */}
                <div className="login-home-ft">
                  <button className="login-submit-btn" onClick={handleLogin} disabled={!agreed || loading}>
                    {loading ? t('loggingIn') : t('login')}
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
                    {t('agree')}
                    <a href="#" target="_blank" onClick={e => { e.preventDefault(); setLegalType('privacy'); setShowLegalModal(true); }}>{t('privacy')}</a>
                    <a href="#" target="_blank" onClick={e => { e.preventDefault(); setLegalType('terms'); setShowLegalModal(true); }}>{t('terms')}</a>
                  </span>
                </div>

                {/* More Login Methods */}
                <div className="sso-login">
                  <div className="sso-login-lint">
                    <div className="sso-login-line" />
                    <div className="sso-login-label">{t('moreMethods')}</div>
                    <div className="sso-login-line" />
                  </div>
                  <div className="sso-login-btn">
                    <span className={`sso-btn ${loginMethod === 'sso' ? 'sso-btn-active' : ''}`} onClick={() => setLoginMethod(loginMethod === 'sso' ? null : 'sso')}>
                      {t('ssoLogin')}{loginMethod === 'sso' ? ' ✓' : ''}
                    </span>
                    <span className={`sso-btn ${loginMethod === 'corp' ? 'sso-btn-active' : ''}`} onClick={() => setLoginMethod(loginMethod === 'corp' ? null : 'corp')}>
                      {t('corpLogin')}{loginMethod === 'corp' ? ' ✓' : ''}
                    </span>
                  </div>
                  {loginMethod === 'sso' && (
                    <div className="sso-input-row">
                      <input
                        type="text"
                        className="sso-input"
                        placeholder={t('ssoPlaceholder')}
                        value={ssoDomain}
                        onChange={e => setSsoDomain(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && ssoDomain) window.location.href = ssoDomain.startsWith('http') ? ssoDomain : `https://${ssoDomain}`; }}
                      />
                      <button
                        className="sso-action-btn"
                        disabled={!ssoDomain}
                        onClick={() => { if (ssoDomain) window.location.href = ssoDomain.startsWith('http') ? ssoDomain : `https://${ssoDomain}`; }}
                      >{t('ssoGo')}</button>
                    </div>
                  )}
                  {loginMethod === 'corp' && (
                    <div className="sso-input-row">
                      <input
                        type="text"
                        className="sso-input"
                        placeholder={t('corpPlaceholder')}
                        value={enterpriseCode}
                        onChange={e => setEnterpriseCode(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && enterpriseCode) { alert(`企业编码: ${enterpriseCode}`); } }}
                      />
                      <button
                        className="sso-action-btn"
                        disabled={!enterpriseCode}
                        onClick={() => { if (enterpriseCode) alert(`企业编码: ${enterpriseCode}`); }}
                      >{t('corpValidate')}</button>
                    </div>
                  )}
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

      {/* Password Reset Modal */}
      {showPwResetModal && (
        <div style={modalOverlayStyle} onClick={() => setShowPwResetModal(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)', border: 'none' }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{t('forgetPassword')}</h3>
              <button onClick={() => setShowPwResetModal(false)} style={modalCloseBtnStyle}>×</button>
            </div>
            <div style={{ padding: 20 }}>
              {pwResetSent ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 40, marginBottom: 8, color: 'var(--success)' }}>✓</div>
                  <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>重置链接已发送</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>请检查 {pwResetEmail} 的收件箱</div>
                  <button onClick={() => setShowPwResetModal(false)} style={modalPrimaryBtnStyle}>确定</button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>请输入您的注册邮箱</label>
                    <input
                      type="email"
                      placeholder="请输入邮箱地址"
                      value={pwResetEmail}
                      onChange={e => setPwResetEmail(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 14, boxSizing: 'border-box' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button onClick={() => setShowPwResetModal(false)} style={modalCancelBtnStyle}>取消</button>
                    <button onClick={() => { if (pwResetEmail.trim()) setPwResetSent(true); }}
                      disabled={!pwResetEmail.trim()}
                      style={{ ...modalPrimaryBtnStyle, opacity: pwResetEmail.trim() ? 1 : 0.5, cursor: pwResetEmail.trim() ? 'pointer' : 'not-allowed' }}>
                      发送重置链接
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAQ Modal */}
      {showFaqModal && (
        <div style={modalOverlayStyle} onClick={() => setShowFaqModal(false)}>
          <div style={{ ...modalContentStyle, width: 540 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)', border: 'none' }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{t('faq')}</h3>
              <button onClick={() => setShowFaqModal(false)} style={modalCloseBtnStyle}>×</button>
            </div>
            <div style={{ padding: 20, maxHeight: '60vh', overflow: 'auto' }}>
              {[
                { q: '如何修改密码？', a: '登录后，前往"我的档案"页面，在安全设置中可以修改登录密码。' },
                { q: '忘记密码怎么办？', a: '点击登录页的"忘记密码"链接，输入注册邮箱即可收到密码重置链接。' },
                { q: '如何申请请假？', a: '登录后，前往"我的假勤"页面，点击"申请休假"即可提交请假申请。' },
                { q: '如何查看工资条？', a: '登录后，前往"我的工资"页面即可查看每月的工资明细。' },
                { q: '如何更新个人信息？', a: '登录后，前往"我的档案"页面，点击编辑按钮即可修改个人基本信息。' },
                { q: '系统支持哪些浏览器？', a: '推荐使用 Chrome 90+、Edge 90+、Safari 14+ 等现代浏览器以获得最佳体验。' },
              ].map((item, i) => (
                <div key={i} style={{ marginBottom: i < 5 ? 14 : 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>Q: {item.q}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.a}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--content-bg)', textAlign: 'right' }}>
              <button onClick={() => setShowFaqModal(false)} style={modalPrimaryBtnStyle}>关闭</button>
            </div>
          </div>
        </div>
      )}

      {/* Legal (Privacy/Terms) Modal */}
      {showLegalModal && (
        <div style={modalOverlayStyle} onClick={() => setShowLegalModal(false)}>
          <div style={{ ...modalContentStyle, width: 600 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)', border: 'none' }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{legalType === 'privacy' ? t('privacy') : t('terms')}</h3>
              <button onClick={() => setShowLegalModal(false)} style={modalCloseBtnStyle}>×</button>
            </div>
            <div style={{ padding: 20, maxHeight: '60vh', overflow: 'auto', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              {legalType === 'privacy' ? (
                <>
                  <p style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>iTalent 隐私政策</p>
                  <p>更新日期：2026年1月1日</p>
                  <p>生效日期：2026年1月15日</p>
                  <p style={{ marginTop: 12 }}>本隐私政策阐述了 iTalent 一体化人才管理云平台（以下简称"我们"）如何收集、使用、存储和保护您的个人信息。请您仔细阅读本隐私政策。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>一、我们收集的信息</p>
                  <p>1. 您在注册和使用本平台时主动提供的个人信息，包括但不限于姓名、手机号码、电子邮箱、身份证件信息、教育经历、工作经历等。</p>
                  <p>2. 您在使用本平台过程中产生的信息，包括但不限于考勤记录、请假记录、绩效数据、薪资数据、审批记录等。</p>
                  <p>3. 从您所在企业/组织获取的与工作相关的信息。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>二、我们如何使用信息</p>
                  <p>1. 为人事管理提供数据支撑，包括组织架构管理、人员信息管理、考勤管理等。</p>
                  <p>2. 为企业提供人力资源管理相关的统计分析和决策支持。</p>
                  <p>3. 优化和改进我们的产品和服务。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>三、信息安全</p>
                  <p>我们采用业界领先的安全技术和管理措施来保护您的个人信息，包括但不限于数据加密传输、访问控制、安全审计等。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>四、联系与反馈</p>
                  <p>如您对本隐私政策有任何疑问，请联系您所在企业的人力资源部门或系统管理员。</p>
                </>
              ) : (
                <>
                  <p style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>iTalent 用户服务协议</p>
                  <p>更新日期：2026年1月1日</p>
                  <p>生效日期：2026年1月15日</p>
                  <p style={{ marginTop: 12 }}>欢迎使用 iTalent 一体化人才管理云平台（以下简称"本平台"）。本协议由您与您所在的企业/组织（以下简称"企业"）及平台运营方共同缔结。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>一、服务内容</p>
                  <p>本平台提供组织架构管理、人员信息管理、考勤管理、薪酬管理、招聘管理、培训管理、审批流程管理等一体化人力资源管理服务。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>二、用户义务</p>
                  <p>1. 您应当妥善保管您的账号和密码，不得将账号转借或泄露给他人使用。</p>
                  <p>2. 您应当确保所提供的个人信息真实、准确、完整。</p>
                  <p>3. 您不得利用本平台从事任何违法违规活动。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>三、免责条款</p>
                  <p>因不可抗力、系统维护、网络故障等原因导致的服务中断，我们不承担责任，但将尽合理努力及时恢复服务。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>四、知识产权</p>
                  <p>本平台的所有知识产权归平台运营方所有，未经许可不得复制、修改、传播或以其他方式使用。</p>
                  <p style={{ marginTop: 12, fontWeight: 500 }}>五、协议修改</p>
                  <p>我们有权根据需要修改本协议，修改后的协议将在平台上公布并生效。</p>
                </>
              )}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--content-bg)', textAlign: 'right' }}>
              <button onClick={() => setShowLegalModal(false)} style={modalPrimaryBtnStyle}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
