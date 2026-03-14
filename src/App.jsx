import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, X, MapPin, Heart, Star, Clock, Users, ChevronUp,
  ChevronLeft, Navigation, User, Plus, Check, Map, UserCheck,
  Layers, BookOpen, ArrowRight, Play, Zap, Radio,
} from 'lucide-react';
import { vendors, friends, getFriendsByVendor, filterTags, lateNightVendors, quickServiceVendors } from './data.js';

// ─────────────────────────────────────────────────────────────────
// Design Tokens
// ─────────────────────────────────────────────────────────────────
const C = {
  primary: '#FF7A45',
  primaryLight: '#FFF4ED',
  primaryMid: '#FF9A6C',
  bg: '#F7F7F8',
  white: '#FFFFFF',
  dark: '#1A1A1A',
  mid: '#666666',
  light: '#999999',
  lighter: '#C7C7CC',
  border: '#EBEBEB',
  green: '#34C759',
  greenBg: '#E8FAF0',
  gray: '#C7C7CC',
  yellow: '#FFCC00',
  red: '#FF3B30',
};
const S = {
  sm: '0 2px 8px rgba(0,0,0,0.06)',
  md: '0 4px 16px rgba(0,0,0,0.10)',
  lg: '0 8px 32px rgba(0,0,0,0.14)',
};

// ─────────────────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────────────────
function vendorMatchesFilter(v, activeFilter, searchQuery) {
  const q = searchQuery.trim().toLowerCase();
  if (q) {
    const ok =
      v.name.toLowerCase().includes(q) ||
      v.category.some(c => c.toLowerCase().includes(q)) ||
      v.description.toLowerCase().includes(q) ||
      v.menu.some(m => m.name.toLowerCase().includes(q));
    if (!ok) return false;
  }
  if (!activeFilter || activeFilter === 'all') return true;
  if (['小吃','正餐','饮品','烧烤','水果','甜品'].includes(activeFilter)) return v.category.includes(activeFilter);
  if (activeFilter === 'open') return v.isOnline;
  if (activeFilter === 'cheap') return v.avgPrice.min < 10;
  if (activeFilter === 'latenight') return lateNightVendors.includes(v.id);
  if (activeFilter === 'quick') return quickServiceVendors.includes(v.id);
  return true;
}
const DAY_LABELS = { mon:'一', tue:'二', wed:'三', thu:'四', fri:'五', sat:'六', sun:'日' };
const emojiForVendor = v =>
  v.category.includes('烧烤') ? '🥩' :
  v.category.includes('饮品') ? '🧋' :
  v.category.includes('水果') ? '🍓' :
  v.category.includes('正餐') ? '🍜' : '🍢';

// ═════════════════════════════════════════════════════════════════
// PHONE APP COMPONENTS
// ═════════════════════════════════════════════════════════════════

// ── SVG Map ───────────────────────────────────────────────────────
function SVGMap({ activeVendors, allVendors, onMarkerClick, friendLayerOn, myFavorites, friendMode, friendVendorIds }) {
  const activeIds = new Set(activeVendors.map(v => v.id));
  const friendFavCount = vid => friendLayerOn ? getFriendsByVendor(vid).length : 0;

  return (
    <svg viewBox="0 0 375 560" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
      <rect width="375" height="560" fill="#EAE6DF" />
      <rect x="155" y="265" width="65" height="55" rx="4" fill="#D5E8D4" opacity="0.7" />
      <rect x="15" y="195" width="30" height="25" rx="3" fill="#D5E8D4" opacity="0.5" />
      <rect x="330" y="310" width="28" height="20" rx="3" fill="#D5E8D4" opacity="0.5" />

      {/* Roads */}
      <path d="M 67 335 L 155 292 L 240 195" stroke="#FFF9F4" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 67 335 L 155 292 L 240 195" stroke="#F0EAE0" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 300 175 L 300 270 L 300 385" stroke="#FFF9F4" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 300 175 L 300 270 L 300 385" stroke="#F0EAE0" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 55 350 L 260 350" stroke="#FFF9F4" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M 55 350 L 260 350" stroke="#F0EAE0" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M 155 292 L 175 350" stroke="#FFF9F4" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d="M 155 292 L 175 350" stroke="#F0EAE0" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M 67 335 L 67 350" stroke="#FFF9F4" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d="M 67 335 L 67 350" stroke="#F0EAE0" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M 268 360 L 268 350 L 260 350" stroke="#FFF9F4" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M 268 360 L 268 350 L 260 350" stroke="#F0EAE0" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M 300 385 L 360 437" stroke="#FFF9F4" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d="M 300 385 L 360 437" stroke="#F0EAE0" strokeWidth="8" fill="none" strokeLinecap="round" />

      {/* Campuses */}
      <rect x="12" y="232" width="118" height="103" rx="8" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1.5" />
      <text x="71" y="277" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4A7BAF" fontFamily="Noto Sans SC, PingFang SC, sans-serif">明德大学</text>
      <text x="71" y="294" textAnchor="middle" fontSize="10" fill="#6898C8" fontFamily="Noto Sans SC, PingFang SC, sans-serif">综合类院校</text>
      <circle cx="67" cy="335" r="3.5" fill="#A8C4E0" />
      <text x="86" y="346" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">南门</text>
      <circle cx="12" cy="283" r="3.5" fill="#A8C4E0" />
      <text x="18" y="270" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">正门</text>

      <rect x="237" y="67" width="120" height="108" rx="8" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1.5" />
      <text x="297" y="112" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4A7BAF" fontFamily="Noto Sans SC, PingFang SC, sans-serif">启航工大</text>
      <text x="297" y="129" textAnchor="middle" fontSize="10" fill="#6898C8" fontFamily="Noto Sans SC, PingFang SC, sans-serif">工科院校</text>
      <circle cx="297" cy="67" r="3.5" fill="#A8C4E0" />
      <text x="305" y="60" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">北门</text>
      <circle cx="237" cy="122" r="3.5" fill="#A8C4E0" />
      <text x="213" y="117" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">西门</text>

      <rect x="237" y="385" width="120" height="105" rx="8" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1.5" />
      <text x="297" y="430" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4A7BAF" fontFamily="Noto Sans SC, PingFang SC, sans-serif">新湖师范</text>
      <text x="297" y="447" textAnchor="middle" fontSize="10" fill="#6898C8" fontFamily="Noto Sans SC, PingFang SC, sans-serif">师范类院校</text>
      <circle cx="297" cy="385" r="3.5" fill="#A8C4E0" />
      <text x="305" y="378" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">北门</text>
      <circle cx="357" cy="437" r="3.5" fill="#A8C4E0" />
      <text x="340" y="455" fontSize="9" fill="#7A9EC0" fontFamily="Noto Sans SC, PingFang SC, sans-serif">东门</text>

      <text x="183" y="322" textAnchor="middle" fontSize="10" fill="#888" fontFamily="Noto Sans SC, PingFang SC, sans-serif">中心广场</text>
      <text x="155" y="378" textAnchor="middle" fontSize="10" fill="#888" fontFamily="Noto Sans SC, PingFang SC, sans-serif">大学城商业街</text>

      {/* Vendor markers */}
      {allVendors.map(v => {
        const isActive = activeIds.has(v.id);
        const fCount = friendFavCount(v.id);
        const isFriendVendor = friendMode ? (friendVendorIds || []).includes(v.id) : false;
        const opacity = friendMode ? (isFriendVendor ? 1 : 0.2) : (isActive ? 1 : 0.28);
        const color = v.isOnline ? C.primary : C.gray;
        return (
          <g key={v.id} style={{ cursor: 'pointer', opacity }} onClick={() => isActive && onMarkerClick(v)}>
            {v.type === 'mobile'
              ? <circle cx={v.x} cy={v.y} r="11" fill={friendMode && isFriendVendor ? '#E56B8B' : color} stroke="white" strokeWidth="2" />
              : <rect x={v.x-11} y={v.y-11} width="22" height="22" rx="6" fill={friendMode && isFriendVendor ? '#E56B8B' : color} stroke="white" strokeWidth="2" />}
            {v.isOnline && <circle cx={v.x+8} cy={v.y-8} r="4" fill={C.green} stroke="white" strokeWidth="1.5" />}
            {fCount > 0 && !friendMode && (
              <g>
                <circle cx={v.x-9} cy={v.y-9} r="7" fill="white" stroke={C.primary} strokeWidth="1" />
                <text x={v.x-9} y={v.y-6} textAnchor="middle" fontSize="7" fontWeight="700" fill={C.primary}>{fCount > 9 ? '9+' : fCount}</text>
              </g>
            )}
            {friendMode && isFriendVendor && (
              <g>
                <circle cx={v.x+9} cy={v.y-9} r="7" fill="white" stroke="#E56B8B" strokeWidth="1" />
                <text x={v.x+9} y={v.y-6} textAnchor="middle" fontSize="9" fontWeight="700" fill="#E56B8B">+</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ── Splash Screen ──────────────────────────────────────────────────
function SplashScreen({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 1600); return () => clearTimeout(t); }, []);
  return (
    <div onClick={onDone} style={{ height: '100%', background: C.primary, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', userSelect: 'none' }}>
      <div style={{ width: 84, height: 84, background: 'white', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="20" r="10" stroke={C.primary} strokeWidth="3" />
          <path d="M24 30 L24 44" stroke={C.primary} strokeWidth="3" strokeLinecap="round" />
          <path d="M17 44 L31 44" stroke={C.primary} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="20" r="4" fill={C.primary} />
        </svg>
      </div>
      <div style={{ color: 'white', fontSize: 26, fontWeight: 700, letterSpacing: 2, marginBottom: 10, fontFamily: 'Noto Serif SC, serif' }}>觅食圈</div>
      <div style={{ color: 'rgba(255,255,255,0.82)', fontSize: 15 }}>你负责饿，我负责找</div>
      <div style={{ position: 'absolute', bottom: 48, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>点击任意处跳过</div>
    </div>
  );
}

// ── Preview Card ───────────────────────────────────────────────────
function PreviewCard({ vendor, onClose, onDetail, myFavorites, onToggleFavorite }) {
  if (!vendor) return null;
  const fList = getFriendsByVendor(vendor.id);
  const isFav = myFavorites.includes(vendor.id);
  return (
    <div className="slide-up" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: C.white, borderRadius: '16px 16px 0 0', boxShadow: S.lg, padding: '12px 16px 24px', zIndex: 30 }}>
      <div style={{ width: 36, height: 4, background: C.border, borderRadius: 2, margin: '0 auto 12px' }} />
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ width: 76, height: 76, borderRadius: 10, background: vendor.isOnline ? '#FFF4ED' : '#F5F5F5', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
          {emojiForVendor(vendor)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: C.dark }}>{vendor.name}</span>
            <span style={{ fontSize: 10, color: vendor.type === 'mobile' ? C.primary : C.mid, background: vendor.type === 'mobile' ? C.primaryLight : '#F2F2F2', padding: '1px 6px', borderRadius: 99 }}>
              {vendor.type === 'mobile' ? '流动摊' : '实体店'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Star size={12} fill="#FFCC00" color="#FFCC00" />
              <span style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>{vendor.rating}</span>
            </div>
            <span style={{ fontSize: 13, color: C.light }}>·</span>
            <span style={{ fontSize: 13, color: C.mid }}>¥{vendor.avgPrice.min}–{vendor.avgPrice.max}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: vendor.isOnline ? C.green : C.gray, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: vendor.isOnline ? C.green : C.light }}>
              {vendor.isOnline ? (vendor.type === 'mobile' ? `出摊中 · ${vendor.currentLocation}` : '营业中') : (vendor.type === 'mobile' ? '未出摊' : '已打烊')}
            </span>
          </div>
        </div>
        <button onClick={() => onToggleFavorite(vendor.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, alignSelf: 'flex-start' }}>
          <Heart size={20} fill={isFav ? C.primary : 'none'} color={isFav ? C.primary : C.lighter} />
        </button>
      </div>
      <p style={{ fontSize: 13, color: C.mid, marginTop: 10, lineHeight: 1.5 }}>{vendor.description}</p>
      {fList.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, padding: '8px 10px', background: '#FFF4ED', borderRadius: 8 }}>
          <div style={{ display: 'flex' }}>
            {fList.slice(0, 3).map((f, i) => (
              <div key={f.id} style={{ width: 22, height: 22, borderRadius: '50%', background: f.color, border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: 'white', marginLeft: i > 0 ? -8 : 0 }}>{f.initial}</div>
            ))}
          </div>
          <span style={{ fontSize: 12, color: C.primary }}>{fList.map(f => f.name).join('、')} 收藏了这里</span>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <button onClick={onClose} style={{ flex: 1, padding: '11px 0', border: `1px solid ${C.border}`, borderRadius: 10, background: 'white', fontSize: 14, color: C.mid, cursor: 'pointer', fontWeight: 500 }}>关闭</button>
        <button onClick={() => onDetail(vendor)} style={{ flex: 2, padding: '11px 0', border: 'none', borderRadius: 10, background: C.primary, fontSize: 14, color: 'white', cursor: 'pointer', fontWeight: 600 }}>查看详情</button>
      </div>
    </div>
  );
}

// ── Bottom Sheet ───────────────────────────────────────────────────
function BottomSheet({ vendors: list, onVendorClick, isOpen, onToggle }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: C.white, borderRadius: '16px 16px 0 0', boxShadow: '0 -2px 16px rgba(0,0,0,0.08)', transition: 'height 0.3s ease-out', height: isOpen ? 340 : 104, overflow: 'hidden', zIndex: 20 }}>
      <div onClick={onToggle} style={{ padding: '10px 16px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 36, height: 4, background: C.border, borderRadius: 2, margin: '0 auto' }} />
      </div>
      <div style={{ padding: '0 16px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: C.dark }}>附近 <span style={{ color: C.primary }}>{list.length}</span> 家美食</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }} onClick={onToggle}>
          <span style={{ fontSize: 12, color: C.light }}>{isOpen ? '收起' : '展开'}</span>
          <ChevronUp size={14} color={C.light} style={{ transform: isOpen ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.2s' }} />
        </div>
      </div>
      <div className="no-scrollbar" style={{ overflowY: 'auto', maxHeight: 280, padding: '4px 0 8px' }}>
        {list.map(v => {
          const fCount = getFriendsByVendor(v.id).length;
          return (
            <div key={v.id} onClick={() => onVendorClick(v)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', cursor: 'pointer', borderBottom: `1px solid ${C.bg}` }}>
              <div style={{ width: 46, height: 46, borderRadius: 10, flexShrink: 0, background: v.isOnline ? '#FFF4ED' : '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{emojiForVendor(v)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: C.dark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.name}</span>
                  <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 99, flexShrink: 0, color: v.type === 'mobile' ? C.primary : C.mid, background: v.type === 'mobile' ? C.primaryLight : '#F2F2F2' }}>{v.type === 'mobile' ? '流动' : '实体'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Star size={11} fill="#FFCC00" color="#FFCC00" />
                    <span style={{ fontSize: 12, fontWeight: 500, color: C.dark }}>{v.rating}</span>
                  </div>
                  <span style={{ fontSize: 12, color: C.light }}>¥{v.avgPrice.min}–{v.avgPrice.max}</span>
                  {fCount > 0 && <span style={{ fontSize: 11, color: C.primary }}><Heart size={9} fill={C.primary} color={C.primary} style={{ display: 'inline', verticalAlign: 'middle' }} /> {fCount}友</span>}
                </div>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: v.isOnline ? C.green : C.gray, flexShrink: 0 }} />
            </div>
          );
        })}
        {list.length === 0 && <div style={{ padding: '24px 16px', textAlign: 'center', color: C.light, fontSize: 13 }}>没有匹配结果</div>}
      </div>
    </div>
  );
}

// ── Map View ───────────────────────────────────────────────────────
function MapView({ onVendorDetail, myFavorites, onToggleFavorite, onFriendList }) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [friendLayerOn, setFriendLayerOn] = useState(false);
  const [previewVendor, setPreviewVendor] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const filtered = vendors.filter(v => vendorMatchesFilter(v, activeFilter, search));

  return (
    <div style={{ height: '100%', position: 'relative', background: '#EAE6DF', overflow: 'hidden' }}>
      <SVGMap activeVendors={filtered} allVendors={vendors} onMarkerClick={v => { setPreviewVendor(v); setSheetOpen(false); }} friendLayerOn={friendLayerOn} myFavorites={myFavorites} />
      {/* Top Bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '10px 12px 0', zIndex: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', minWidth: 0 }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, background: C.white, borderRadius: 12, padding: '9px 12px', boxShadow: S.sm }}>
            <Search size={16} color={C.lighter} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索商户、菜品…" style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, background: 'transparent', color: C.dark, fontFamily: 'inherit' }} />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><X size={15} color={C.lighter} /></button>}
          </div>
          {/* Friend layer toggle — explicit switch */}
          <button
            onClick={() => { setFriendLayerOn(v => !v); setPreviewVendor(null); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 10px', borderRadius: 12, flexShrink: 0,
              background: friendLayerOn ? C.primaryLight : C.white,
              border: `1.5px solid ${friendLayerOn ? C.primary : C.border}`,
              cursor: 'pointer', boxShadow: S.sm, transition: 'border-color 0.2s, background 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            <Users size={13} color={friendLayerOn ? C.primary : C.light} />
            <span style={{ fontSize: 12, color: friendLayerOn ? C.primary : C.mid, fontWeight: 500 }}>好友</span>
            {/* Toggle pill */}
            <div style={{ width: 32, height: 18, borderRadius: 9, background: friendLayerOn ? C.primary : '#DEDEDE', position: 'relative', transition: 'background 0.22s', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: 2, left: friendLayerOn ? 14 : 2, width: 14, height: 14, borderRadius: '50%', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.18)', transition: 'left 0.22s ease' }} />
            </div>
          </button>
        </div>
        <div className="no-scrollbar" style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '8px 0 10px' }}>
          {filterTags.map(tag => {
            const sel = activeFilter === tag.id;
            return (
              <button key={tag.id} onClick={() => setActiveFilter(sel ? 'all' : tag.id)} style={{ padding: '5px 12px', borderRadius: 99, flexShrink: 0, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: sel ? 500 : 400, background: sel ? C.primary : C.white, color: sel ? 'white' : C.dark, boxShadow: S.sm, transition: 'background 0.15s, color 0.15s' }}>
                {tag.label}
              </button>
            );
          })}
        </div>
      </div>
      {previewVendor && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 29 }} onClick={e => e.target === e.currentTarget && setPreviewVendor(null)}>
          <PreviewCard vendor={previewVendor} onClose={() => setPreviewVendor(null)} onDetail={v => { setPreviewVendor(null); onVendorDetail(v); }} myFavorites={myFavorites} onToggleFavorite={onToggleFavorite} />
        </div>
      )}
      {!previewVendor && <BottomSheet vendors={filtered} onVendorClick={v => setPreviewVendor(v)} isOpen={sheetOpen} onToggle={() => setSheetOpen(v => !v)} />}
    </div>
  );
}

// ── Vendor Detail ──────────────────────────────────────────────────
function VendorDetail({ vendor, onBack, myFavorites, onToggleFavorite, onFriendMap }) {
  const [votedTags, setVotedTags] = useState([]);
  const isFav = myFavorites.includes(vendor.id);
  const fList = getFriendsByVendor(vendor.id);
  const toggleTag = label => setVotedTags(prev => prev.includes(label) ? prev.filter(t => t !== label) : [...prev, label]);
  const dayOrder = ['mon','tue','wed','thu','fri','sat','sun'];
  const tagBg = (type, voted) => voted ? C.primary : type === 'positive' ? C.primaryLight : type === 'negative' ? '#FFF0F0' : '#F5F5F5';
  const tagColor = (type, voted) => voted ? 'white' : type === 'positive' ? C.primary : type === 'negative' ? C.red : C.mid;

  return (
    <div className="slide-right" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: C.bg }}>
      <div style={{ background: C.white, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px 8px' }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><ChevronLeft size={22} color={C.dark} /></button>
          <button onClick={() => onToggleFavorite(vendor.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: isFav ? C.primaryLight : '#F5F5F5', border: 'none', borderRadius: 99, padding: '6px 14px', cursor: 'pointer' }}>
            <Heart size={15} fill={isFav ? C.primary : 'none'} color={isFav ? C.primary : C.mid} />
            <span style={{ fontSize: 13, fontWeight: 500, color: isFav ? C.primary : C.mid }}>{isFav ? '已收藏' : '收藏'}</span>
          </button>
        </div>
        <div style={{ height: 160, background: vendor.isOnline ? 'linear-gradient(135deg, #FFF4ED, #FFE8D8)' : 'linear-gradient(135deg, #F5F5F5, #EBEBEB)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>
          {emojiForVendor(vendor)}
        </div>
        <div style={{ padding: '14px 16px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: C.dark }}>{vendor.name}</h1>
            <span style={{ fontSize: 11, color: vendor.type === 'mobile' ? C.primary : C.mid, background: vendor.type === 'mobile' ? C.primaryLight : '#F2F2F2', padding: '2px 8px', borderRadius: 99 }}>{vendor.type === 'mobile' ? '流动摊贩' : '实体店铺'}</span>
            {vendor.vendorManaged && <span style={{ fontSize: 10, color: '#34C759', background: '#E8FAF0', padding: '2px 6px', borderRadius: 99 }}>已认证</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Star size={14} fill="#FFCC00" color="#FFCC00" />
              <span style={{ fontSize: 15, fontWeight: 700, color: C.dark }}>{vendor.rating}</span>
              <span style={{ fontSize: 12, color: C.light }}>({vendor.ratingCount})</span>
            </div>
            <span style={{ color: C.lighter }}>·</span>
            <span style={{ fontSize: 14, color: C.mid }}>人均 ¥{vendor.avgPrice.min}–{vendor.avgPrice.max}</span>
          </div>
          <p style={{ fontSize: 13, color: C.mid, marginTop: 8, lineHeight: 1.6 }}>{vendor.description}</p>
        </div>
      </div>
      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', paddingBottom: 24 }}>
        {fList.length > 0 && (
          <div onClick={() => onFriendMap && onFriendMap()} style={{ margin: '10px 16px 0', background: C.white, borderRadius: 12, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', boxShadow: S.sm }}>
            <div style={{ display: 'flex' }}>
              {fList.slice(0, 4).map((f, i) => (
                <div key={f.id} style={{ width: 28, height: 28, borderRadius: '50%', background: f.color, border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', marginLeft: i > 0 ? -10 : 0 }}>{f.initial}</div>
              ))}
            </div>
            <span style={{ fontSize: 13, color: C.dark, flex: 1 }}><span style={{ fontWeight: 600 }}>{fList.map(f => f.name).join('、')}</span> 收藏了这里</span>
            <Heart size={15} fill={C.primary} color={C.primary} />
          </div>
        )}
        {/* Business Status */}
        <div style={{ margin: '10px 16px 0', background: C.white, borderRadius: 12, padding: '14px', boxShadow: S.sm }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginBottom: 12 }}>{vendor.type === 'fixed' ? '营业状态' : '出摊状态'}</h2>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 99, background: vendor.isOnline ? C.greenBg : '#F5F5F5', marginBottom: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: vendor.isOnline ? C.green : C.gray }} />
            <span style={{ fontSize: 13, fontWeight: 500, color: vendor.isOnline ? C.green : C.mid }}>{vendor.isOnline ? (vendor.type === 'mobile' ? '出摊中' : '营业中') : (vendor.type === 'mobile' ? '未出摊' : '已打烊')}</span>
          </div>
          {vendor.type === 'mobile' ? (
            <>
              {vendor.isOnline && <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}><MapPin size={14} color={C.primary} style={{ marginTop: 1, flexShrink: 0 }} /><span style={{ fontSize: 13, color: C.dark }}>当前位置：<span style={{ fontWeight: 500 }}>{vendor.currentLocation}</span></span></div>}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}><Clock size={14} color={C.light} style={{ marginTop: 1, flexShrink: 0 }} /><span style={{ fontSize: 13, color: C.mid }}>{vendor.typicalSchedule}</span></div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}><Navigation size={14} color={C.light} style={{ marginTop: 1, flexShrink: 0 }} /><span style={{ fontSize: 13, color: C.mid }}>常出没：{vendor.frequentAreas}</span></div>
              <div style={{ borderTop: `1px solid ${C.bg}`, paddingTop: 10 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.mid, marginBottom: 8 }}>最近出摊记录</p>
                {vendor.recentCheckIns.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < vendor.recentCheckIns.length - 1 ? `1px solid ${C.bg}` : 'none' }}>
                    <span style={{ fontSize: 12, color: C.dark }}>{c.time}</span>
                    <span style={{ fontSize: 12, color: C.mid }}>{c.location}</span>
                    <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 99, color: c.by === 'vendor' ? '#34C759' : C.light, background: c.by === 'vendor' ? '#E8FAF0' : '#F5F5F5' }}>{c.by === 'vendor' ? '摊主自报' : '学生报点'}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}><MapPin size={14} color={C.light} style={{ marginTop: 1, flexShrink: 0 }} /><span style={{ fontSize: 13, color: C.mid }}>{vendor.fixedAddress}</span></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                {dayOrder.map(day => {
                  const h = vendor.businessHours[day];
                  return (
                    <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 0' }}>
                      <span style={{ fontSize: 12, color: C.mid, width: 16 }}>周{DAY_LABELS[day]}</span>
                      <span style={{ fontSize: 12, color: h ? C.dark : C.lighter }}>{h ? `${h.open}–${h.close}` : '休息'}</span>
                      {h?.extra && <span style={{ fontSize: 10, color: C.primary }}>+夜</span>}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
        {/* Menu */}
        <div style={{ margin: '10px 16px 0', background: C.white, borderRadius: 12, padding: '14px', boxShadow: S.sm }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginBottom: 12 }}>菜单 / 招牌菜</h2>
          {vendor.menu.map((item, i) => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < vendor.menu.length - 1 ? `1px solid ${C.bg}` : 'none' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ fontSize: 14, color: C.dark, fontWeight: item.isSignature ? 600 : 400 }}>{item.name}</span>
                  {item.isSignature && <span style={{ fontSize: 10, color: C.primary, background: C.primaryLight, padding: '1px 5px', borderRadius: 4 }}>招牌</span>}
                  {item.isRecommended && !item.isSignature && <span style={{ fontSize: 10, color: '#34C759', background: '#E8FAF0', padding: '1px 5px', borderRadius: 4 }}>推荐</span>}
                </div>
              </div>
              <span style={{ fontSize: 15, fontWeight: 600, color: C.primary }}>¥{item.price}</span>
            </div>
          ))}
        </div>
        {/* Tags */}
        <div style={{ margin: '10px 16px 0', background: C.white, borderRadius: 12, padding: '14px', boxShadow: S.sm }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginBottom: 12 }}>大家都说</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {vendor.tags.map(tag => {
              const voted = votedTags.includes(tag.label);
              return (
                <button key={tag.label} onClick={() => toggleTag(tag.label)} style={{ padding: '5px 12px', borderRadius: 99, border: voted ? 'none' : `1px solid ${tag.type === 'positive' ? '#FFD9C5' : tag.type === 'negative' ? '#FFCACA' : '#E5E5E5'}`, background: tagBg(tag.type, voted), color: tagColor(tag.type, voted), fontSize: 13, cursor: 'pointer', fontWeight: voted ? 500 : 400, transition: 'all 0.15s' }}>
                  {tag.label} · {voted ? tag.count + 1 : tag.count}
                </button>
              );
            })}
          </div>
        </div>
        {/* Reviews */}
        <div style={{ margin: '10px 16px 0', background: C.white, borderRadius: 12, padding: '14px', boxShadow: S.sm }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginBottom: 12 }}>学生短评</h2>
          {vendor.reviews.map((r, i) => (
            <div key={r.id} style={{ padding: '10px 0', borderBottom: i < vendor.reviews.length - 1 ? `1px solid ${C.bg}` : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F0E6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#9B6BDF' }}>{r.user.slice(0, 1)}</div>
                  <span style={{ fontSize: 13, fontWeight: 500, color: C.dark }}>{r.user}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {Array.from({ length: 5 }).map((_, idx) => <Star key={idx} size={10} fill={idx < r.rating ? '#FFCC00' : 'none'} color={idx < r.rating ? '#FFCC00' : C.lighter} />)}
                  <span style={{ fontSize: 11, color: C.light, marginLeft: 4 }}>{r.time}</span>
                </div>
              </div>
              <p style={{ fontSize: 13, color: C.mid, lineHeight: 1.6 }}>{r.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Friend List ────────────────────────────────────────────────────
function FriendList({ onBack, onFriendMap, myFavorites }) {
  return (
    <div className="slide-right" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: C.bg }}>
      <div style={{ background: C.white, padding: '12px 16px 16px', boxShadow: S.sm, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><ChevronLeft size={22} color={C.dark} /></button>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: C.dark }}>好友美食地图</h1>
        </div>
        <p style={{ fontSize: 13, color: C.light, marginLeft: 38 }}>看看朋友都在吃什么</p>
      </div>
      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {friends.map(f => {
          const newForMe = f.favorites.filter(vid => !myFavorites.includes(vid)).length;
          return (
            <div key={f.id} onClick={() => onFriendMap(f)} style={{ background: C.white, borderRadius: 14, padding: '16px', marginBottom: 10, cursor: 'pointer', boxShadow: S.sm, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: f.color, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'white' }}>{f.initial}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 16, fontWeight: 600, color: C.dark }}>{f.name}</span>
                  <span style={{ fontSize: 11, color: C.light, background: '#F5F5F5', padding: '1px 6px', borderRadius: 99 }}>{f.school}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Heart size={12} fill={C.primary} color={C.primary} />
                  <span style={{ fontSize: 13, color: C.mid }}>收藏了 {f.favorites.length} 家</span>
                  {newForMe > 0 && <span style={{ fontSize: 11, color: C.primary, background: C.primaryLight, padding: '1px 8px', borderRadius: 99 }}>{newForMe} 家未导入</span>}
                </div>
              </div>
              <ChevronLeft size={16} color={C.lighter} style={{ transform: 'rotate(180deg)' }} />
            </div>
          );
        })}
        <div style={{ background: C.primaryLight, borderRadius: 12, padding: '14px', border: `1px solid #FFD9C5` }}>
          <p style={{ fontSize: 13, color: C.primary, lineHeight: 1.7 }}>好友收藏的地方，往往是真正好吃的地方。点击查看好友的美食地图，一键导入全部收藏。</p>
        </div>
      </div>
    </div>
  );
}

// ── Friend Map View ────────────────────────────────────────────────
function FriendMapView({ friend, onBack, myFavorites, onImportAll, onImportOne }) {
  const [imported, setImported] = useState(false);
  const [importedIds, setImportedIds] = useState([]);
  const [previewVendor, setPreviewVendor] = useState(null);
  const friendVendors = vendors.filter(v => friend.favorites.includes(v.id));
  const newVendors = friendVendors.filter(v => !myFavorites.includes(v.id));
  const allImported = imported || newVendors.every(v => importedIds.includes(v.id) || myFavorites.includes(v.id));

  return (
    <div className="slide-right" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: C.bg }}>
      <div style={{ background: C.white, padding: '12px 16px 14px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, boxShadow: S.sm }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><ChevronLeft size={22} color={C.dark} /></button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: friend.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white' }}>{friend.initial}</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: C.dark }}>{friend.name}的收藏</div>
            <div style={{ fontSize: 12, color: C.light }}>共 {friendVendors.length} 家</div>
          </div>
        </div>
        <button onClick={() => { onImportAll(friend.favorites); setImported(true); }} disabled={allImported} style={{ padding: '7px 14px', borderRadius: 10, border: 'none', background: allImported ? '#F5F5F5' : C.primary, color: allImported ? C.light : 'white', fontSize: 13, fontWeight: 600, cursor: allImported ? 'default' : 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          {allImported ? <><Check size={14} /> 已导入</> : <><Plus size={14} /> 一键导入</>}
        </button>
      </div>
      <div style={{ height: 200, position: 'relative', flexShrink: 0 }}>
        <SVGMap activeVendors={friendVendors} allVendors={vendors} onMarkerClick={v => setPreviewVendor(v)} friendLayerOn={false} myFavorites={myFavorites} friendMode={true} friendVendorIds={friend.favorites} />
        {previewVendor && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: C.white, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: S.md }}>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: C.dark }}>{previewVendor.name}</span>
              <span style={{ fontSize: 12, color: C.light, marginLeft: 8 }}>¥{previewVendor.avgPrice.min}–{previewVendor.avgPrice.max}</span>
            </div>
            <button onClick={() => setPreviewVendor(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} color={C.light} /></button>
          </div>
        )}
      </div>
      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '10px 16px' }}>
        <p style={{ fontSize: 12, color: C.light, marginBottom: 8 }}>收藏列表</p>
        {friendVendors.map(v => {
          const alreadyMine = myFavorites.includes(v.id) || importedIds.includes(v.id) || imported;
          return (
            <div key={v.id} style={{ background: C.white, borderRadius: 12, padding: '12px 14px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12, boxShadow: S.sm }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: v.isOnline ? '#FFF4ED' : '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{emojiForVendor(v)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.dark, marginBottom: 2 }}>{v.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Star size={11} fill="#FFCC00" color="#FFCC00" />
                  <span style={{ fontSize: 12, color: C.dark }}>{v.rating}</span>
                  <span style={{ fontSize: 12, color: C.light }}>¥{v.avgPrice.min}–{v.avgPrice.max}</span>
                  <span style={{ fontSize: 11, color: C.light }}>{friend.savedTimes[v.id] || '最近'}收藏</span>
                </div>
              </div>
              <button onClick={() => { if (!alreadyMine) { onImportOne(v.id); setImportedIds(prev => [...prev, v.id]); }}} style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: alreadyMine ? C.greenBg : C.primaryLight, border: 'none', cursor: alreadyMine ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {alreadyMine ? <Check size={14} color={C.green} /> : <Plus size={14} color={C.primary} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Bottom Nav ─────────────────────────────────────────────────────
// ── My Favorites ──────────────────────────────────────────────────
function MyFavorites({ onBack, myFavorites, onToggleFavorite, onVendorDetail }) {
  const favVendors = vendors.filter(v => myFavorites.includes(v.id));

  return (
    <div className="slide-right" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: C.bg }}>
      {/* Header */}
      <div style={{ background: C.white, padding: '12px 16px 14px', flexShrink: 0, boxShadow: S.sm }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <ChevronLeft size={22} color={C.dark} />
          </button>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: C.dark }}>我的收藏</h1>
          {favVendors.length > 0 && (
            <span style={{ fontSize: 13, color: C.light, marginLeft: 2 }}>{favVendors.length} 家</span>
          )}
        </div>
      </div>

      {favVendors.length === 0 ? (
        /* Empty state */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 32px', textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: C.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, marginBottom: 20 }}>🗺️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: C.dark, marginBottom: 8 }}>还没有收藏任何商户</div>
          <div style={{ fontSize: 14, color: C.light, lineHeight: 1.75, marginBottom: 28 }}>
            在地图上发现喜欢的摊位或店铺，<br />点击详情页的收藏按钮保存到这里
          </div>
          <button onClick={onBack} style={{ padding: '11px 28px', background: C.primary, color: 'white', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            去地图找找看
          </button>
        </div>
      ) : (
        <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
          {/* Mini map showing my pins */}
          <div style={{ height: 185, position: 'relative', flexShrink: 0 }}>
            <SVGMap
              activeVendors={favVendors}
              allVendors={vendors}
              onMarkerClick={v => onVendorDetail(v)}
              friendLayerOn={false}
              myFavorites={myFavorites}
              friendMode={true}
              friendVendorIds={myFavorites}
            />
            {/* Overlay label */}
            <div style={{ position: 'absolute', top: 10, left: 10, background: 'white', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: C.mid, boxShadow: S.sm }}>
              我收藏的地方
            </div>
          </div>

          {/* List */}
          <div style={{ padding: '12px 16px' }}>
            <p style={{ fontSize: 12, color: C.light, marginBottom: 8 }}>已收藏 {favVendors.length} 家商户</p>
            {favVendors.map(v => (
              <div
                key={v.id}
                onClick={() => onVendorDetail(v)}
                style={{ background: C.white, borderRadius: 12, padding: '12px 14px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12, boxShadow: S.sm, cursor: 'pointer' }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: v.isOnline ? '#FFF4ED' : '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                  {emojiForVendor(v)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.dark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.name}</span>
                    <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 99, flexShrink: 0, color: v.type === 'mobile' ? C.primary : C.mid, background: v.type === 'mobile' ? C.primaryLight : '#F2F2F2' }}>
                      {v.type === 'mobile' ? '流动' : '实体'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: v.isOnline ? C.green : C.gray, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: v.isOnline ? C.green : C.light }}>
                      {v.isOnline ? (v.type === 'mobile' ? '出摊中' : '营业中') : (v.type === 'mobile' ? '未出摊' : '已打烊')}
                    </span>
                    <span style={{ fontSize: 12, color: C.light }}>¥{v.avgPrice.min}–{v.avgPrice.max}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft: 'auto' }}>
                      <Star size={10} fill="#FFCC00" color="#FFCC00" />
                      <span style={{ fontSize: 12, fontWeight: 500, color: C.dark }}>{v.rating}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); onToggleFavorite(v.id); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, flexShrink: 0 }}
                >
                  <Heart size={18} fill={C.primary} color={C.primary} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BottomNav({ screen, setScreen }) {
  const tabs = [{ id: 'map', icon: Map, label: '发现' }, { id: 'friends', icon: Users, label: '好友' }, { id: 'profile', icon: Heart, label: '收藏' }];
  const active =
    screen === 'map' ? 'map' :
    (screen === 'friendList' || screen === 'friendMap') ? 'friends' :
    screen === 'favorites' ? 'profile' : 'map';
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: C.white, borderTop: `1px solid ${C.border}`, display: 'flex', paddingBottom: 8, zIndex: 50 }}>
      {tabs.map(tab => {
        const on = tab.id === active;
        return (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === 'map') setScreen('map');
              else if (tab.id === 'friends') setScreen('friendList');
              else if (tab.id === 'profile') setScreen('favorites');
            }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8px 0', border: 'none', background: 'none', cursor: 'pointer', gap: 3 }}
          >
            <tab.icon size={22} color={on ? C.primary : C.lighter} strokeWidth={on ? 2 : 1.5} fill={tab.id === 'profile' && on ? C.primary : 'none'} />
            <span style={{ fontSize: 10, color: on ? C.primary : C.lighter, fontWeight: on ? 600 : 400 }}>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function StatusBar() {
  return (
    <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100, pointerEvents: 'none' }}>
      <span style={{ fontSize: 15, fontWeight: 600, color: C.dark }}>19:30</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <svg width="17" height="12" viewBox="0 0 17 12">{[0,1,2,3].map(i => <rect key={i} x={i*4+1} y={12-(i+1)*3} width="3" height={(i+1)*3} rx="0.5" fill={C.dark} opacity="0.85" />)}</svg>
        <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0" y="1" width="22" height="10" rx="2.5" stroke={C.dark} strokeWidth="1.2" fill="none" opacity="0.85" /><rect x="22.5" y="4" width="2" height="4" rx="1" fill={C.dark} opacity="0.6" /><rect x="1.5" y="2.5" width="16" height="7" rx="1.5" fill={C.dark} opacity="0.85" /></svg>
      </div>
    </div>
  );
}

function PhoneShell({ children }) {
  return (
    <div style={{ width: 393, height: 852, background: '#0F0F0F', borderRadius: 54, padding: 12, boxShadow: '0 40px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06), inset 0 0 0 1.5px rgba(255,255,255,0.04)', position: 'relative', flexShrink: 0 }}>
      <div style={{ position: 'absolute', left: -4, top: 120, width: 4, height: 36, background: '#222', borderRadius: '2px 0 0 2px' }} />
      <div style={{ position: 'absolute', left: -4, top: 168, width: 4, height: 68, background: '#222', borderRadius: '2px 0 0 2px' }} />
      <div style={{ position: 'absolute', left: -4, top: 248, width: 4, height: 68, background: '#222', borderRadius: '2px 0 0 2px' }} />
      <div style={{ position: 'absolute', right: -4, top: 172, width: 4, height: 88, background: '#222', borderRadius: '0 2px 2px 0' }} />
      <div style={{ width: '100%', height: '100%', background: C.white, borderRadius: 42, overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', width: 120, height: 34, background: '#000', borderRadius: 20, zIndex: 200 }} />
        {children}
        <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', width: 134, height: 5, background: 'rgba(0,0,0,0.2)', borderRadius: 3, zIndex: 200 }} />
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════
// LANDING PAGE — ANIMATED DEMOS
// ═════════════════════════════════════════════════════════════════

// ── Vendor Tracking Demo ──────────────────────────────────────────
function VendorTrackingDemo() {
  const [phase, setPhase] = useState(0);
  const total = 4;

  useEffect(() => {
    const t = setInterval(() => setPhase(p => (p + 1) % total), 2200);
    return () => clearInterval(t);
  }, []);

  const showMap = phase >= 0;
  const showPulse = phase >= 1;
  const showCard = phase >= 2;
  const showHistory = phase >= 3;

  return (
    <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(255,122,69,0.10)', border: '1px solid #FFE8D8', position: 'relative', overflow: 'hidden', minHeight: 300 }}>
      {/* mini map background */}
      <div style={{ background: '#EAE6DF', borderRadius: 12, overflow: 'hidden', height: 160, position: 'relative', marginBottom: 16 }}>
        <svg viewBox="0 0 300 160" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
          <rect width="300" height="160" fill="#EAE6DF" />
          <rect x="10" y="60" width="80" height="60" rx="6" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1" />
          <text x="50" y="94" textAnchor="middle" fontSize="9" fill="#4A7BAF" fontFamily="Noto Sans SC, sans-serif">明德大学</text>
          <rect x="200" y="20" width="80" height="60" rx="6" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1" />
          <text x="240" y="54" textAnchor="middle" fontSize="9" fill="#4A7BAF" fontFamily="Noto Sans SC, sans-serif">启航工大</text>
          <path d="M 90 90 L 160 80 L 200 60" stroke="#F0EAE0" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M 90 90 L 160 80 L 200 60" stroke="#FFF9F4" strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* Vendor marker */}
          {showMap && (
            <g style={{ opacity: 1 }}>
              <circle cx="148" cy="82" r="11" fill={C.primary} stroke="white" strokeWidth="2" />
              {showPulse && <circle cx="156" cy="74" r="4" fill="#34C759" stroke="white" strokeWidth="1.5" />}
            </g>
          )}
        </svg>

        {/* Floating status card */}
        {showCard && (
          <div style={{ position: 'absolute', top: 10, right: 10, background: 'white', borderRadius: 10, padding: '8px 12px', boxShadow: S.md, animation: 'card-slide-in 0.3s ease-out', minWidth: 148 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#34C759', animation: 'pulse-glow 2s infinite' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#34C759' }}>出摊中</span>
            </div>
            <div style={{ fontSize: 11, color: C.dark, fontWeight: 600, marginBottom: 2 }}>鸭腿阿姨</div>
            <div style={{ fontSize: 10, color: C.mid }}>明德大学南门对面</div>
          </div>
        )}
      </div>

      {/* Check-in history */}
      <div style={{ space: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.mid, marginBottom: 8 }}>最近出摊记录</div>
        {[
          { time: '今天 18:30', loc: '明德南门对面', by: 'vendor' },
          { time: '昨天 17:45', loc: '启航工大北门', by: 'user' },
          { time: '3天前 18:00', loc: '明德南门对面', by: 'vendor' },
        ].map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 2 ? '1px solid #F5F5F5' : 'none', opacity: showHistory ? 1 : 0, transform: showHistory ? 'none' : 'translateY(6px)', transition: `opacity 0.3s ${i * 0.1}s, transform 0.3s ${i * 0.1}s` }}>
            <span style={{ fontSize: 11, color: C.dark }}>{r.time}</span>
            <span style={{ fontSize: 11, color: C.mid }}>{r.loc}</span>
            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 99, color: r.by === 'vendor' ? '#34C759' : C.light, background: r.by === 'vendor' ? '#E8FAF0' : '#F5F5F5' }}>{r.by === 'vendor' ? '自报' : '学生'}</span>
          </div>
        ))}
      </div>

      {/* Step dots */}
      <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 16 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} style={{ width: i === phase ? 20 : 6, height: 6, borderRadius: 3, background: i === phase ? C.primary : '#E5E5E5', transition: 'width 0.3s, background 0.3s' }} />
        ))}
      </div>
    </div>
  );
}

// ── Friend Layer Demo ─────────────────────────────────────────────
function FriendLayerDemo() {
  const [toggled, setToggled] = useState(false);
  const [badgePhase, setBadgePhase] = useState(0);

  useEffect(() => {
    const cycle = () => {
      setToggled(false);
      setBadgePhase(0);
      setTimeout(() => { setToggled(true); }, 1200);
      setTimeout(() => { setBadgePhase(1); }, 1800);
      setTimeout(() => { setBadgePhase(2); }, 2300);
      setTimeout(() => { setBadgePhase(3); }, 2800);
    };
    cycle();
    const t = setInterval(cycle, 5500);
    return () => clearInterval(t);
  }, []);

  const markers = [
    { x: 95, y: 75, hasFriend: true, count: 3, friends: ['W','L','J'], colors: ['#5B9BD5','#E56B8B','#6BAD6B'] },
    { x: 175, y: 50, hasFriend: true, count: 2, friends: ['L','J'], colors: ['#E56B8B','#6BAD6B'] },
    { x: 55,  y: 115, hasFriend: false },
    { x: 155, y: 110, hasFriend: false },
  ];

  return (
    <div style={{ background: 'white', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(91,155,213,0.10)', border: '1px solid #E0EEFF', position: 'relative', overflow: 'hidden', minHeight: 300 }}>
      {/* Toggle switch UI */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={14} color={toggled ? C.primary : C.lighter} style={{ transition: 'color 0.3s' }} />
          <span style={{ fontSize: 13, color: toggled ? C.primary : C.mid, fontWeight: toggled ? 600 : 400, transition: 'color 0.3s' }}>好友图层</span>
        </div>
        <div
          onClick={() => setToggled(v => !v)}
          style={{
            width: 44, height: 26, borderRadius: 13, background: toggled ? C.primary : '#E5E5E5',
            position: 'relative', cursor: 'pointer', transition: 'background 0.3s',
          }}
        >
          <div style={{
            position: 'absolute', top: 3, left: toggled ? 21 : 3,
            width: 20, height: 20, borderRadius: '50%', background: 'white',
            boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.3s ease',
          }} />
        </div>
      </div>

      {/* Mini map */}
      <div style={{ background: '#EAE6DF', borderRadius: 12, overflow: 'hidden', height: 155, position: 'relative', marginBottom: 16 }}>
        <svg viewBox="0 0 230 155" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid slice">
          <rect width="230" height="155" fill="#EAE6DF" />
          <path d="M 30 130 L 100 85 L 165 55" stroke="#F0EAE0" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M 30 130 L 100 85 L 165 55" stroke="#FFF9F4" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="10" y="85" width="65" height="52" rx="6" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1" />
          <text x="42" y="113" textAnchor="middle" fontSize="8" fill="#4A7BAF" fontFamily="Noto Sans SC, sans-serif">明德大学</text>
          <rect x="140" y="20" width="70" height="52" rx="6" fill="#C8DCF0" stroke="#A8C4E0" strokeWidth="1" />
          <text x="175" y="48" textAnchor="middle" fontSize="8" fill="#4A7BAF" fontFamily="Noto Sans SC, sans-serif">启航工大</text>

          {markers.map((m, i) => (
            <g key={i}>
              {/* Regular marker */}
              {i % 2 === 0
                ? <circle cx={m.x} cy={m.y} r="10" fill={m.hasFriend && toggled ? '#FF7A45' : '#FF9A6C'} stroke="white" strokeWidth="2" />
                : <rect x={m.x-10} y={m.y-10} width="20" height="20" rx="5" fill={m.hasFriend && toggled ? '#FF7A45' : '#FF9A6C'} stroke="white" strokeWidth="2" />}

              {/* Friend badges */}
              {m.hasFriend && toggled && m.count > 0 && (
                <g style={{ animation: `badge-pop 0.35s ${i * 0.15}s ease-out both` }}>
                  {m.friends.slice(0, 2).map((initial, fi) => (
                    <g key={fi}>
                      <circle cx={m.x - 8 + fi * 12} cy={m.y - 13} r="8" fill={m.colors[fi]} stroke="white" strokeWidth="1.5" />
                      <text x={m.x - 8 + fi * 12} y={m.y - 10} textAnchor="middle" fontSize="6" fontWeight="700" fill="white">{initial}</text>
                    </g>
                  ))}
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Friend summary card */}
      {toggled && badgePhase >= 2 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#FFF4ED', borderRadius: 10, animation: 'card-slide-in 0.3s ease-out' }}>
          <div style={{ display: 'flex' }}>
            {[{ i: 'W', c: '#5B9BD5' }, { i: 'L', c: '#E56B8B' }, { i: 'J', c: '#6BAD6B' }].map((f, i) => (
              <div key={i} style={{ width: 24, height: 24, borderRadius: '50%', background: f.c, border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: 'white', marginLeft: i > 0 ? -8 : 0 }}>{f.i}</div>
            ))}
          </div>
          <span style={{ fontSize: 12, color: C.primary }}>3位好友都收藏了<span style={{ fontWeight: 600 }}>鸭腿阿姨</span></span>
          <Heart size={13} fill={C.primary} color={C.primary} style={{ marginLeft: 'auto' }} />
        </div>
      )}

      {/* Step dots */}
      <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 14 }}>
        {[0,1,2,3].map(i => {
          const active = !toggled ? i === 0 : badgePhase < 2 ? i === 1 : i === 2 || i === 3;
          return <div key={i} style={{ width: active && i === (toggled ? badgePhase + 1 : 0) ? 20 : 6, height: 6, borderRadius: 3, background: active ? C.primary : '#E5E5E5', transition: 'all 0.3s' }} />;
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════
// LANDING PAGE SECTIONS
// ═════════════════════════════════════════════════════════════════

const LP = {
  pageBg: '#FFFCF7',
  sectionAlt: '#FFF7EE',
  darkBg: '#1C1208',
  border: '#FFE8D0',
};

function NavBar({ onTryClick }) {
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: 'rgba(255,252,247,0.92)',
      backdropFilter: 'blur(16px)',
      borderBottom: `1px solid ${LP.border}`,
      padding: '0 5vw',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 60,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: C.primary, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="20" r="10" stroke="white" strokeWidth="3.5" />
            <path d="M24 30 L24 42" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="24" cy="20" r="4" fill="white" />
          </svg>
        </div>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.dark, letterSpacing: 1, fontFamily: 'Noto Serif SC, serif' }}>觅食圈</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        {['产品理念', '核心功能', '使用指南'].map(label => (
          <a key={label} href={`#${label}`} style={{ fontSize: 14, color: C.mid, textDecoration: 'none', fontWeight: 400, transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = C.primary} onMouseLeave={e => e.target.style.color = C.mid}>{label}</a>
        ))}
        <button onClick={onTryClick} style={{ padding: '8px 20px', background: C.primary, color: 'white', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          体验原型
        </button>
      </div>
    </nav>
  );
}

function HeroSection({ phoneRef }) {
  return (
    <section style={{ background: LP.pageBg, padding: '80px 5vw 60px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6vw', flexWrap: 'wrap', minHeight: '90vh' }}>
      {/* Left: copy */}
      <div style={{ flex: '1 1 440px', maxWidth: 520 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: C.primaryLight, borderRadius: 99, padding: '5px 14px', marginBottom: 28, border: `1px solid #FFD9C5` }}>
          <Radio size={13} color={C.primary} />
          <span style={{ fontSize: 13, color: C.primary, fontWeight: 500 }}>三校大学城 · 美食实时导航</span>
        </div>

        <h1 style={{ fontSize: 'clamp(36px, 4vw, 54px)', fontWeight: 900, color: C.dark, lineHeight: 1.2, marginBottom: 20, letterSpacing: '-0.5px', fontFamily: 'Noto Sans SC, sans-serif' }}>
          那个卖鸭腿的阿姨，<br />
          <span style={{ color: C.primary }}>今天在南门</span>
        </h1>

        <p style={{ fontSize: 17, color: C.mid, lineHeight: 1.8, marginBottom: 36, fontWeight: 400 }}>
          流动摊贩实时上线，好友收藏社交推荐 —<br />大学城觅食，不再靠运气，不再刷微信群。
        </p>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 40, background: 'white', borderRadius: 16, border: `1px solid ${LP.border}`, overflow: 'hidden', boxShadow: S.sm }}>
          {[
            { num: '10+', label: '周边商户' },
            { num: '3所', label: '覆盖高校' },
            { num: '实时', label: '出摊追踪' },
          ].map((stat, i) => (
            <div key={stat.label} style={{ flex: 1, padding: '18px 0', textAlign: 'center', borderLeft: i > 0 ? `1px solid ${LP.border}` : 'none' }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: C.primary, lineHeight: 1 }}>{stat.num}</div>
              <div style={{ fontSize: 12, color: C.light, marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => phoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', background: C.primary, color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(255,122,69,0.35)', transition: 'transform 0.15s, box-shadow 0.15s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(255,122,69,0.4)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(255,122,69,0.35)'; }}>
            <Play size={16} fill="white" color="white" />
            立即体验原型
          </button>
          <a href="#产品理念" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '14px 24px', background: 'white', color: C.dark, border: `1px solid ${LP.border}`, borderRadius: 12, fontSize: 15, fontWeight: 500, cursor: 'pointer', textDecoration: 'none' }}>
            了解详情 <ArrowRight size={15} />
          </a>
        </div>
      </div>

      {/* Right: phone */}
      <div ref={phoneRef} style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 12, color: C.light, textAlign: 'center', letterSpacing: 0.5 }}>点击手机屏幕开始互动</div>
        <div style={{ filter: 'drop-shadow(0 32px 64px rgba(0,0,0,0.25))', animation: 'float-up 4s ease-in-out infinite' }}>
          {/* Phone shell rendered by parent */}
          <div id="phone-container-hero" />
        </div>
      </div>
    </section>
  );
}

function WhySection() {
  return (
    <section id="产品理念" style={{ background: LP.sectionAlt, padding: '96px 5vw' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* ── Header: left-right split ── */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6vw', marginBottom: 64, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 360px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.primary, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16 }}>产品理念</div>
            <h2 style={{ fontSize: 'clamp(32px, 3.6vw, 48px)', fontWeight: 900, color: C.dark, lineHeight: 1.15, letterSpacing: '-0.5px' }}>
              大学城吃饭，<br />为什么这么难？
            </h2>
          </div>
          <p style={{ flex: '1 1 280px', fontSize: 16, color: C.mid, lineHeight: 1.9, paddingBottom: 6, maxWidth: 380 }}>
            觅食圈从三个被所有平台忽视的真实痛点出发，做它们完全没有覆盖到的事。
          </p>
        </div>

        {/* ── Divider ── */}
        <div style={{ height: 1, background: '#F0E4D4', marginBottom: 0 }} />

        {/* ── Item 01 — Full width ── */}
        <div style={{ padding: '52px 0', position: 'relative', overflow: 'hidden' }}>
          {/* Watermark */}
          <span style={{ position: 'absolute', right: -8, top: '50%', transform: 'translateY(-50%)', fontSize: 160, fontWeight: 900, color: C.primary, opacity: 0.05, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>01</span>

          <div style={{ display: 'flex', gap: '6vw', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* Left: scenario */}
            <div style={{ flex: '1 1 340px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: C.primary, letterSpacing: 1, marginBottom: 20 }}>
                <span style={{ display: 'inline-block', width: 18, height: 2, background: C.primary, borderRadius: 1 }} />
                核心差异化
              </div>
              <blockquote style={{ fontSize: 'clamp(20px, 2vw, 26px)', fontWeight: 700, color: C.dark, lineHeight: 1.45, margin: '0 0 20px', borderLeft: `3px solid ${C.primary}`, paddingLeft: 20 }}>
                鸭腿阿姨今天在不在南门？<br />烧烤摊几点出来？
              </blockquote>
              <p style={{ fontSize: 15, color: C.mid, lineHeight: 1.85, paddingLeft: 20 }}>
                每次出门前，只能在十几个微信群里问，或者直接出门碰运气。流动摊贩是大学城最受欢迎的美食来源，却在所有平台上完全不可见。
              </p>
            </div>
            {/* Right: solution */}
            <div style={{ flex: '1 1 260px', paddingTop: 4 }}>
              <div style={{ fontSize: 12, color: C.light, marginBottom: 12, fontWeight: 500 }}>觅食圈的解法</div>
              <div style={{ fontSize: 'clamp(17px, 1.6vw, 20px)', fontWeight: 700, color: C.dark, lineHeight: 1.4, marginBottom: 20 }}>
                把流动摊贩纳入地图，<br />实时在线状态一眼可见
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['摊主一键打卡上线', '学生众包报点', '双轨实时同步'].map(t => (
                  <span key={t} style={{ fontSize: 12, padding: '5px 12px', borderRadius: 99, background: C.primaryLight, color: C.primary, fontWeight: 500 }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Divider ── */}
        <div style={{ height: 1, background: '#F0E4D4' }} />

        {/* ── Items 02 & 03 — side by side ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 0 }}>
          {[
            {
              num: '02', label: '社交属性', accent: '#4A7BAF', accentBg: '#EEF4FF', accentLight: 'rgba(74,123,175,0.08)',
              quote: '"那家麻辣烫很好吃" ——\n哪家？在哪里？',
              scenario: '朋友的口头推荐散落在聊天记录里，找不到地址，也不知道今天还开不开。社交推荐最可信，却也最难沉淀。',
              solution: '好友收藏地图，一键可查，还能批量导入',
              tags: ['好友图层叠加', '一键批量导入'],
            },
            {
              num: '03', label: '学生专属', accent: '#34A853', accentBg: '#EDFAF2', accentLight: 'rgba(52,168,83,0.07)',
              quote: '大众点评根本\n搜不到校门外的小摊。',
              scenario: '现有平台面向大众，收录的是连锁品牌。学生最爱的小摊不在里面，评价维度也完全不对。',
              solution: '只做大学城，只评学生在意的维度',
              tags: ['性价比', '分量 / 等待时间', '深夜营业'],
            },
          ].map((item, i) => (
            <div key={item.num} style={{ padding: '48px 0 52px', paddingRight: i === 0 ? '5vw' : 0, paddingLeft: i === 1 ? '5vw' : 0, borderLeft: i === 1 ? '1px solid #F0E4D4' : 'none', position: 'relative', overflow: 'hidden' }}>
              {/* Watermark */}
              <span style={{ position: 'absolute', right: 0, bottom: 8, fontSize: 110, fontWeight: 900, color: item.accent, opacity: 0.05, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>{item.num}</span>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: item.accent, letterSpacing: 1, marginBottom: 18 }}>
                <span style={{ display: 'inline-block', width: 14, height: 2, background: item.accent, borderRadius: 1 }} />
                {item.label}
              </div>
              <blockquote style={{ fontSize: 'clamp(17px, 1.6vw, 21px)', fontWeight: 700, color: C.dark, lineHeight: 1.45, margin: '0 0 16px', borderLeft: `3px solid ${item.accent}`, paddingLeft: 16, whiteSpace: 'pre-line' }}>
                {item.quote}
              </blockquote>
              <p style={{ fontSize: 14, color: C.mid, lineHeight: 1.85, marginBottom: 24, paddingLeft: 16 }}>
                {item.scenario}
              </p>
              <div style={{ paddingLeft: 16 }}>
                <div style={{ fontSize: 12, color: C.light, marginBottom: 8, fontWeight: 500 }}>解法</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: C.dark, marginBottom: 14 }}>{item.solution}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {item.tags.map(t => (
                    <span key={t} style={{ fontSize: 12, padding: '4px 11px', borderRadius: 99, background: item.accentBg, color: item.accent, fontWeight: 500 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Divider ── */}
        <div style={{ height: 1, background: '#F0E4D4' }} />

      </div>
    </section>
  );
}

function VendorTrackingSection() {
  return (
    <section id="核心功能" style={{ background: LP.pageBg, padding: '80px 5vw' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '6vw', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 380px', maxWidth: 500 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#E8FAF0', borderRadius: 99, padding: '5px 14px', marginBottom: 24, border: '1px solid #C5E8C5' }}>
            <Zap size={13} color="#34C759" />
            <span style={{ fontSize: 13, color: '#34C759', fontWeight: 600 }}>实时追踪 · 绿点呼吸</span>
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 2.8vw, 38px)', fontWeight: 800, color: C.dark, lineHeight: 1.3, marginBottom: 16 }}>
            流动摊贩<br />
            <span style={{ color: C.primary }}>今天出摊了吗？</span>
          </h2>
          <p style={{ fontSize: 16, color: C.mid, lineHeight: 1.8, marginBottom: 32 }}>
            流动摊贩支持实时打卡上线。标记点右上角亮起绿色状态点 = 正在出摊；变灰 = 今日未出。不再需要靠猜或刷微信群。
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { step: '01', title: '右上角绿点 = 正在出摊', desc: '流动摊贩在线时，标记点右上角亮起绿色状态点，离线则变灰，一眼识别' },
              { step: '02', title: '查看实时位置与出摊记录', desc: '点击进入详情，看当前精确位置和近3次出摊历史' },
              { step: '03', title: '摊主自报 + 学生众包双轨', desc: '摊主一键打卡，学生也可报点，信息更及时准确' },
            ].map(item => (
              <div key={item.step} style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: C.primaryLight, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: C.primary }}>{item.step}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: C.dark, marginBottom: 3 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: C.mid, lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ flex: '1 1 320px', maxWidth: 400 }}>
          <VendorTrackingDemo />
        </div>
      </div>
    </section>
  );
}

function FriendMapSection() {
  return (
    <section style={{ background: LP.sectionAlt, padding: '80px 5vw' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '6vw', flexWrap: 'wrap-reverse' }}>
        <div style={{ flex: '1 1 320px', maxWidth: 400 }}>
          <FriendLayerDemo />
        </div>
        <div style={{ flex: '1 1 380px', maxWidth: 500 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#F0E8FF', borderRadius: 99, padding: '5px 14px', marginBottom: 24, border: '1px solid #D4BAFF' }}>
            <Heart size={13} color="#9B6BDF" fill="#9B6BDF" />
            <span style={{ fontSize: 13, color: '#9B6BDF', fontWeight: 600 }}>社交图钉 · 好友推荐</span>
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 2.8vw, 38px)', fontWeight: 800, color: C.dark, lineHeight: 1.3, marginBottom: 16 }}>
            朋友觉得好吃的，<br />
            <span style={{ color: C.primary }}>才是真的好吃</span>
          </h2>
          <p style={{ fontSize: 16, color: C.mid, lineHeight: 1.8, marginBottom: 32 }}>
            开启好友图层，地图上所有被朋友收藏的商户都会显示好友头像角标。朋友的真实收藏，比任何算法推荐都更值得信任。
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { step: '01', title: '右上角开启好友图层', desc: '一键叠加好友收藏信息，角标数字 = 有多少位好友收藏' },
              { step: '02', title: '进入好友个人美食地图', desc: '点击"好友列表"查看室友、学长学姐都收藏了哪些好店' },
              { step: '03', title: '一键导入全部收藏', desc: '觉得朋友品味和你相近？一键批量导入 ta 的全部收藏' },
            ].map(item => (
              <div key={item.step} style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: '#F0E8FF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#9B6BDF' }}>{item.step}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: C.dark, marginBottom: 3 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: C.mid, lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function GuideSection({ onTryClick }) {
  const steps = [
    { icon: '👆', title: '点击启动', desc: '点击手机屏幕，从启动页进入地图主页' },
    { icon: '🗺️', title: '地图浏览', desc: '找到右上角亮绿点的流动摊贩标记，点击查看实时状态' },
    { icon: '🔍', title: '筛选 & 搜索', desc: '用顶部标签筛选品类或场景，或直接输入关键词' },
    { icon: '❤️', title: '收藏商户', desc: '进入详情页，点击右上角"收藏"保存到你的地图' },
    { icon: '👥', title: '开启好友图层', desc: '点击地图右上角的好友按钮，查看朋友的收藏标识' },
    { icon: '📥', title: '导入好友收藏', desc: '进入好友地图，一键导入 ta 的全部美食收藏' },
  ];

  return (
    <section id="使用指南" style={{ background: LP.darkBg, padding: '80px 5vw' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ fontSize: 13, color: C.primaryMid, fontWeight: 600, letterSpacing: 2, marginBottom: 12 }}>使用指南</div>
          <h2 style={{ fontSize: 'clamp(28px, 3vw, 40px)', fontWeight: 800, color: 'white', lineHeight: 1.3, marginBottom: 14 }}>六步完整体验</h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', maxWidth: 480, margin: '0 auto' }}>按顺序完成下面的流程，体验觅食圈的完整设计逻辑</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 52 }}>
          {steps.map((step, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '22px 20px', display: 'flex', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,122,69,0.15)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{step.icon}</div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: C.primary, background: 'rgba(255,122,69,0.15)', padding: '1px 7px', borderRadius: 99 }}>0{i + 1}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'white' }}>{step.title}</span>
                </div>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button onClick={onTryClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '16px 36px', background: C.primary, color: 'white', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 6px 24px rgba(255,122,69,0.4)', transition: 'transform 0.15s, box-shadow 0.15s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(255,122,69,0.5)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(255,122,69,0.4)'; }}>
            <Play size={18} fill="white" color="white" />
            立即开始体验原型
            <ArrowRight size={18} />
          </button>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 14 }}>全部数据均为演示用途，无需注册登录</p>
        </div>
      </div>
    </section>
  );
}

function FooterSection() {
  return (
    <footer style={{ background: LP.darkBg, borderTop: '1px solid rgba(255,255,255,0.06)', padding: '32px 5vw', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, background: C.primary, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="15" height="15" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="20" r="10" stroke="white" strokeWidth="4" />
            <path d="M24 30 L24 42" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <circle cx="24" cy="20" r="4" fill="white" />
          </svg>
        </div>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.7)', fontFamily: 'Noto Serif SC, serif' }}>觅食圈</span>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>大学城美食地图 v1.0 MVP 原型</span>
      </div>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>所有数据为演示用途 · 面向大学生的美食发现产品</span>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────────
// PHONE APP STATE + FULL LAYOUT
// ─────────────────────────────────────────────────────────────────
function PhoneApp({ screen, setScreen, selectedVendor, setSelectedVendor, selectedFriend, setSelectedFriend, myFavorites, toggleFavorite, importAll, importOne }) {
  const showNav = ['map', 'friendList', 'friendMap', 'favorites'].includes(screen);

  return (
    <>
      {screen === 'splash' && <SplashScreen onDone={() => setScreen('map')} />}
      {screen !== 'splash' && (
        <>
          <StatusBar />
          <div style={{ position: 'absolute', inset: 0, top: 44, bottom: showNav ? 57 : 0, overflow: 'hidden' }}>
            {screen === 'map' && <MapView onVendorDetail={v => { setSelectedVendor(v); setScreen('detail'); }} myFavorites={myFavorites} onToggleFavorite={toggleFavorite} onFriendList={() => setScreen('friendList')} />}
            {screen === 'detail' && selectedVendor && <VendorDetail vendor={selectedVendor} onBack={() => setScreen('map')} myFavorites={myFavorites} onToggleFavorite={toggleFavorite} onFriendMap={() => setScreen('friendList')} />}
            {screen === 'friendList' && <FriendList onBack={() => setScreen('map')} onFriendMap={f => { setSelectedFriend(f); setScreen('friendMap'); }} myFavorites={myFavorites} />}
            {screen === 'friendMap' && selectedFriend && <FriendMapView friend={selectedFriend} onBack={() => setScreen('friendList')} myFavorites={myFavorites} onImportAll={importAll} onImportOne={importOne} />}
            {screen === 'favorites' && <MyFavorites onBack={() => setScreen('map')} myFavorites={myFavorites} onToggleFavorite={toggleFavorite} onVendorDetail={v => { setSelectedVendor(v); setScreen('detail'); }} />}
          </div>
          {showNav && <BottomNav screen={screen} setScreen={setScreen} />}
        </>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState('splash');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [myFavorites, setMyFavorites] = useState([]);
  const phoneRef = useRef(null);
  const phoneSectionRef = useRef(null);

  const toggleFavorite = vid => setMyFavorites(prev => prev.includes(vid) ? prev.filter(id => id !== vid) : [...prev, vid]);
  const importAll = vids => setMyFavorites(prev => Array.from(new Set([...prev, ...vids])));
  const importOne = vid => setMyFavorites(prev => prev.includes(vid) ? prev : [...prev, vid]);

  const scrollToPhone = () => phoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const phoneEl = (
    <PhoneShell>
      <PhoneApp
        screen={screen} setScreen={setScreen}
        selectedVendor={selectedVendor} setSelectedVendor={setSelectedVendor}
        selectedFriend={selectedFriend} setSelectedFriend={setSelectedFriend}
        myFavorites={myFavorites}
        toggleFavorite={toggleFavorite}
        importAll={importAll}
        importOne={importOne}
      />
    </PhoneShell>
  );

  return (
    <div style={{ background: LP.pageBg, minHeight: '100vh' }}>
      <NavBar onTryClick={scrollToPhone} />

      {/* ── HERO ── */}
      <section style={{ background: LP.pageBg, padding: '80px 5vw 60px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5vw', flexWrap: 'wrap', minHeight: '88vh' }}>
        {/* Left copy */}
        <div style={{ flex: '1 1 420px', maxWidth: 520 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: C.primaryLight, borderRadius: 99, padding: '5px 14px', marginBottom: 28, border: `1px solid #FFD9C5` }}>
            <Radio size={13} color={C.primary} />
            <span style={{ fontSize: 13, color: C.primary, fontWeight: 500 }}>三校大学城 · 美食实时导航</span>
          </div>
          <h1 style={{ fontSize: 'clamp(34px, 3.8vw, 52px)', fontWeight: 900, color: C.dark, lineHeight: 1.2, marginBottom: 20, letterSpacing: '-0.5px' }}>
            那个卖鸭腿的阿姨，<br />
            <span style={{ color: C.primary }}>今天在南门</span>
          </h1>
          <p style={{ fontSize: 17, color: '#555', lineHeight: 1.85, marginBottom: 36 }}>
            流动摊贩实时上线 · 好友收藏社交推荐<br />
            大学城觅食，不再靠运气，不再刷微信群。
          </p>
          <div style={{ display: 'flex', gap: 0, marginBottom: 40, background: 'white', borderRadius: 16, border: `1px solid ${LP.border}`, overflow: 'hidden', boxShadow: S.sm, width: 'fit-content' }}>
            {[{ num: '10+', label: '周边商户' }, { num: '3所', label: '覆盖高校' }, { num: '实时', label: '出摊追踪' }].map((stat, i) => (
              <div key={stat.label} style={{ padding: '16px 28px', textAlign: 'center', borderLeft: i > 0 ? `1px solid ${LP.border}` : 'none' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: C.primary, lineHeight: 1 }}>{stat.num}</div>
                <div style={{ fontSize: 12, color: C.light, marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button onClick={scrollToPhone} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', background: C.primary, color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 20px rgba(255,122,69,0.35)', transition: 'all 0.15s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(255,122,69,0.42)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(255,122,69,0.35)'; }}>
              <Play size={15} fill="white" color="white" />立即体验原型
            </button>
            <a href="#产品理念" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '14px 22px', background: 'white', color: C.dark, border: `1px solid ${LP.border}`, borderRadius: 12, fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>
              了解更多 <ArrowRight size={14} />
            </a>
          </div>
        </div>

        {/* Right: phone */}
        <div ref={phoneRef} style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ fontSize: 12, color: C.light }}>点击手机屏幕开始互动</div>
          <div style={{ animation: 'float-up 4s ease-in-out infinite', filter: 'drop-shadow(0 28px 56px rgba(0,0,0,0.22))' }}>
            {phoneEl}
          </div>
        </div>
      </section>

      <WhySection />
      <VendorTrackingSection />
      <FriendMapSection />

      {/* ── Prototype anchor (scroll target only, no visible content) ── */}
      <div ref={phoneSectionRef} />

      <GuideSection onTryClick={scrollToPhone} />
      <FooterSection />

      <style>{`
        @keyframes badge-pop {
          0%   { opacity: 0; transform: scale(0.4); }
          70%  { opacity: 1; transform: scale(1.15); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes card-slide-in {
          from { opacity: 0; transform: translateX(16px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse-glow {
          0%,100% { box-shadow: 0 0 0 0 rgba(52,199,89,0.5); }
          50%      { box-shadow: 0 0 0 8px rgba(52,199,89,0); }
        }
        @keyframes float-up {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-10px); }
        }
        html { scroll-padding-top: 70px; }
      `}</style>
    </div>
  );
}
