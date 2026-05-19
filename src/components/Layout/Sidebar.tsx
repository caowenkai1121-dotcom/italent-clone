import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { homeApi, leaveApi, notificationApi } from '../../api/client';
import './Layout.css';

interface MenuItem {
  name: string;
  path: string;
  children?: { name: string; path: string }[];
}

interface MenuCategory {
  name: string;
  items: MenuItem[];
}

function SidebarIcon({ name }: { name: string }) {
  const color = 'rgba(255,255,255,0.65)';
  const size = 16;
  const icons: Record<string, ReactNode> = {
    '员工自助': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
    '组织员工': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
    '干部管理2.0': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    '薪酬社保': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>,
    '预算成本': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z"/></svg>,
    '假勤管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>,
    '知识库': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12zM10 9h8v2h-8zm0 3h4v2h-4zm0-6h8v2h-8z"/></svg>,
    '招聘管理系统': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>,
    '校招管理系统': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>,
    '面试运营系统': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>,
    '审批中心': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
    '文化激励': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>,
    '动态管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>,
    '服务中心': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/></svg>,
    '推荐运营中心': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>,
    '校园大使管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>,
    '外部推荐管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>,
    '学习管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/></svg>,
    'AI陪练': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M21 10.5V18l-3-3h-4c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2h5l3-3v5.5h2v2h-2zM13 18H3c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2h10v2H3v8h10v2z"/></svg>,
    'Mr. Sen管理': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2a3 3 0 100 6 3 3 0 000-6zm0 8c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
    '员工调查': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>,
    '北森问卷': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
    '问卷调查': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>,
    'Ocean': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93z"/></svg>,
    '开放应用连接': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M17 7h-4v2h4c1.65 0 3 1.35 3 3s-1.35 3-3 3h-4v2h4c2.76 0 5-2.24 5-5s-2.24-5-5-5zm-6 8H7c-1.65 0-3-1.35-3-3s1.35-3 3-3h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-2zm-3-4h8v2H8z"/></svg>,
	    '开放应用链接': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/></svg>,
    '北森iTalent': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/></svg>,
    '操作日志': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>,
    '数据归档': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H4V4h16v16zM8 9h8v2H8zm0 3h8v2H8z"/></svg>,
    '企业设置': <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>,
  };
  return icons[name] || <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>;
}

// menuData defined below as fullCatalog

// Full catalog for the "全部菜单" popup
const fullCatalog: MenuCategory[] = [
  {
    name: '员工自助',
    items: [
      { name: '动态', path: '/dynamic' }, { name: '日程', path: '/schedule' },
      { name: '我的工资', path: '/salary' },
      { name: '我的审批', path: '/approval', children: [
        { name: '我的待办', path: '/approval/todo' }, { name: '我的申请', path: '/approval/apply' },
        { name: '我的委托', path: '/approval/delegate' }, { name: '常用审批意见', path: '/approval/common' },
      ]},
      { name: '我的档案', path: '/profile' },
      { name: '我的假勤', path: '/attendance', children: [
        { name: '我的月报', path: '/attendance/monthly' }, { name: '我的出勤', path: '/attendance/work' },
        { name: '我的休假', path: '/attendance/vacation' }, { name: '我的加班', path: '/attendance/overtime' },
        { name: '我的出差', path: '/attendance/travel' }, { name: '我的公出', path: '/attendance/out' },
      ]},
      { name: '自助申请', path: '/self-service', children: [
        { name: '人事申请（离职可查看交接事项）', path: '/self-service/hr' },
      ]},
      { name: '我的招聘', path: '/recruitment', children: [
        { name: '我提报的需求', path: '/recruitment/demand' }, { name: '筛选简历', path: '/recruitment/resume' },
        { name: '我的面试', path: '/recruitment/interview' },
      ]},
      { name: '我的签署', path: '/sign' },
      { name: '常用功能', path: '/common', children: [
        { name: '我要调动', path: '/common/transfer' }, { name: '我要休假', path: '/common/vacation' },
        { name: '我要出差', path: '/common/travel' }, { name: '我要公出', path: '/common/out' },
      ]},
      { name: '我的融入计划', path: '/integration' },
      { name: '报表', path: '/reports', children: [
        { name: '订阅管理', path: '/reports/subscription' },
      ]},
    ],
  },
  {
    name: '组织员工',
    items: [
      { name: '组织架构图', path: '/org/org-chart' },
      { name: '人员信息', path: '/org/employee', children: [
        { name: '黑名单管理', path: '/org/blacklist' }, { name: '员工信息审批', path: '/org/employee-approval' },
        { name: '员工信息查询', path: '/org/employee-query' },
      ]},
      { name: '录用入职', path: '/org/onboarding' },
      { name: '任职管理', path: '/org/employment' },
      { name: '合同协议', path: '/org/contract', children: [
        { name: '合同模板', path: '/org/contract-template' }, { name: '电子签署', path: '/org/e-sign' },
      ]},
      { name: '人员子集', path: '/org/subset' },
      { name: '组织管理', path: '/org/org-management', children: [
        { name: '部门管理', path: '/org/dept-management' }, { name: '岗位管理', path: '/org/position-mgmt' },
      ]},
      { name: '职务体系', path: '/org/position' }, { name: '编制管理', path: '/org/headcount' },
      { name: '职责转交', path: '/org/transfer' }, { name: '数据分析', path: '/org/analytics' },
      { name: '设置', path: '/org/settings' },
    ],
  },
  { name: '干部管理2.0', items: [{ name: '干部档案', path: '/cadre/profile' }] },
  {
    name: '薪酬社保',
    items: [
      { name: '薪资档案', path: '/payroll/profile' }, { name: '薪酬核算', path: '/payroll/calc' },
      { name: '核算相关数据', path: '/payroll/data' }, { name: '社保管理', path: '/payroll/social' },
      { name: '薪酬支付', path: '/payroll/payment' }, { name: '薪酬激励', path: '/payroll/incentive' },
      { name: '数据分析', path: '/payroll/analytics' }, { name: '设置', path: '/payroll/settings' },
    ],
  },
  {
    name: '预算成本',
    items: [
      { name: '预算管理', path: '/budget/mgmt' }, { name: '统计分析', path: '/budget/stats' },
      { name: '设置', path: '/budget/settings' },
    ],
  },
  {
    name: '假勤管理',
    items: [
      { name: '考勤综合查询', path: '/attman/query' },
      { name: '考勤档案', path: '/attman/profile' },
      { name: '员工', path: '/attman/employee' },
      { name: '排班管理', path: '/attman/schedule' },
      { name: '考勤管理', path: '/attman/mgmt' },
      { name: '考勤申请', path: '/attman/apply' },
      { name: '假期管理', path: '/attman/leave' },
      { name: '数据分析', path: '/attman/analytics' },
      { name: '打卡数据', path: '/attman/clock' },
      { name: '设置', path: '/attman/settings' },
    ],
  },
  {
    name: '知识库',
    items: [
      { name: '知识库管理', path: '/kb/mgmt' }, { name: '词库管理', path: '/kb/dict' },
    ],
  },
  {
    name: '招聘管理系统',
    items: [
      { name: '首页', path: '/recruit/home' }, { name: '仪表盘', path: '/recruit/dashboard' },
      { name: '招聘需求', path: '/recruit/demand' }, { name: '职位', path: '/recruit/job' },
      { name: '项目', path: '/recruit/project' }, { name: '应聘者', path: '/recruit/candidate' },
      { name: '面试', path: '/recruit/interview' }, { name: '预约面试', path: '/recruit/schedule' },
      { name: '猎头推荐', path: '/recruit/headhunter' }, { name: 'RPO推荐', path: '/recruit/rpo' },
      { name: '人才库', path: '/recruit/talent-pool' }, { name: '数据分析', path: '/recruit/analytics' },
      { name: '报表', path: '/recruit/reports' }, { name: '设置', path: '/recruit/settings' },
      { name: '导出PRO信息', path: '/recruit/export-pro' }, { name: '导出猎头推荐信息', path: '/recruit/export-headhunter' },
    ],
  },
  {
    name: '校招管理系统',
    items: [
      { name: '首页', path: '/campus/home' }, { name: '数据看板', path: '/campus/dashboard' },
      { name: '职位', path: '/campus/job' }, { name: '应聘者管理', path: '/campus/candidate' },
      { name: '面试管理', path: '/campus/interview' }, { name: '设置', path: '/campus/settings' },
    ],
  },
  {
    name: '面试运营系统',
    items: [
      { name: '面试标准', path: '/ivo/standard' }, { name: '面试官赋能', path: '/ivo/empower' },
    ],
  },
  {
    name: '审批中心',
    items: [
      { name: '流程监控', path: '/approval-center/monitor' },
    ],
  },
  {
    name: '审批中心',
    items: [
      { name: '流程管理', path: '/approval-admin/flow' }, { name: '管理员委托', path: '/approval-admin/delegate' },
    ],
  },
  {
    name: '文化激励',
    items: [
      { name: '祝福管理', path: '/culture/blessing' }, { name: '企业勋章管理', path: '/culture/medal' },
      { name: '企业标签管理', path: '/culture/tag' }, { name: '打赏管理', path: '/culture/reward' },
    ],
  },
  {
    name: '动态管理',
    items: [
      { name: '频道管理', path: '/feed/channel' }, { name: '内容管理', path: '/feed/content' },
      { name: '动态设置', path: '/feed/settings' },
    ],
  },
  {
    name: '服务中心',
    items: [
      { name: '开具证明', path: '/service/cert' }, { name: '设置', path: '/service/settings' },
    ],
  },
  {
    name: '推荐运营中心',
    items: [
      { name: '工作台', path: '/referral/workbench' }, { name: '奖金管理', path: '/referral/bonus' },
      { name: '积分管理', path: '/referral/points' }, { name: '推荐记录', path: '/referral/records' },
      { name: '设置', path: '/referral/settings' },
    ],
  },
  {
    name: '校园大使管理',
    items: [
      { name: '校园大使工作台', path: '/ambassador/workbench' }, { name: '人员管理', path: '/ambassador/members' },
      { name: '推荐管理', path: '/ambassador/referral' }, { name: '奖金管理', path: '/ambassador/bonus' },
      { name: '积分管理', path: '/ambassador/points' }, { name: '奖励规则管理', path: '/ambassador/rules' },
      { name: '设置', path: '/ambassador/settings' },
    ],
  },
  {
    name: '外部推荐管理',
    items: [
      { name: '人员管理', path: '/ext-ref/members' }, { name: '推荐管理', path: '/ext-ref/referral' },
      { name: '奖金管理', path: '/ext-ref/bonus' }, { name: '积分管理', path: '/ext-ref/points' },
      { name: '奖励规则', path: '/ext-ref/rules' }, { name: '设置', path: '/ext-ref/settings' },
    ],
  },
  {
    name: '学习管理',
    items: [
      { name: '工作台', path: '/learning/workbench' }, { name: '资源管理', path: '/learning/resource' },
      { name: '培训计划', path: '/learning/plan' }, { name: '培训实施', path: '/learning/impl' },
      { name: '考试管理', path: '/learning/exam' }, { name: '师资管理', path: '/learning/teacher' },
      { name: '数据报表', path: '/learning/reports' }, { name: '数据看板', path: '/learning/dashboard' },
      { name: '运营中心', path: '/learning/ops' }, { name: '设置', path: '/learning/settings' },
    ],
  },
  { name: 'AI陪练', items: [{ name: '设置', path: '/ai-coach/settings' }] },
  { name: 'Mr. Sen管理', items: [{ name: '设置', path: '/mrsen/settings' }] },
  { name: '员工调查', items: [{ name: '设置', path: '/survey/settings' }] },
  { name: '北森问卷', items: [{ name: '问卷管理', path: '/questionnaire/mgmt' }] },
  {
    name: '问卷调查',
    items: [
      { name: '问卷', path: '/survey2/form' }, { name: '问卷模板', path: '/survey2/template' },
      { name: '问卷分类', path: '/survey2/category' },
    ],
  },
  {
    name: 'Ocean',
    items: [
      { name: '我的主题', path: '/ocean/my-themes' }, { name: '系统主题', path: '/ocean/system-themes' },
      { name: '我的设置', path: '/ocean/settings' },
    ],
  },
  {
    name: '开放应用连接',
    items: [
      { name: '人员关系映射表', path: '/open/mapping' }, { name: '开放应用帐号', path: '/open/account' },
      { name: '操作日志', path: '/open/log' },
    ],
  },
  {
    name: '开放应用链接',
    items: [
      { name: '接口域名映射', path: '/open-link/domain' }, { name: '接口管理', path: '/open-link/api' },
    ],
  },
  { name: '北森iTalent', items: [{ name: '应用设置', path: '/italent/settings' }] },
  {
    name: '操作日志',
    items: [
      { name: '数据变更日志', path: '/log/data' }, { name: '签到日志', path: '/log/checkin' },
    ],
  },
  { name: '数据归档', items: [{ name: '归档查询', path: '/archive/query' }] },
  {
    name: '企业设置',
    items: [
      { name: '管理后台首页', path: '/admin' }, { name: '用户管理', path: '/admin/users' },
      { name: '权限管理', path: '/admin/permissions' }, { name: '组织架构', path: '/admin/org' },
      { name: '数据导入', path: '/admin/import' }, { name: '企业安全', path: '/admin/security' },
      { name: '日志审计', path: '/admin/audit' }, { name: '许可管理', path: '/admin/license' },
      { name: '流程矩阵（新）', path: '/admin/flow-new' }, { name: '流程矩阵', path: '/admin/flow' },
      { name: '语言与时区', path: '/admin/locale' }, { name: '设置', path: '/admin/settings' },
    ],
  },
];

function buildPathNameMap(catalog: MenuCategory[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const cat of catalog) {
    for (const item of cat.items) {
      map[item.path] = item.name;
      if (item.children) {
        for (const child of item.children) {
          map[child.path] = child.name;
        }
      }
    }
  }
  return map;
}

const RECENT_VISITS_KEY = 'italent_recent_visits';
const MAX_RECENT_VISITS = 4;

function loadRecentVisits(): { name: string; path: string }[] {
  try {
    const raw = localStorage.getItem(RECENT_VISITS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentVisit(path: string, name: string) {
  try {
    const visits = loadRecentVisits().filter(v => v.path !== path);
    visits.unshift({ name, path });
    localStorage.setItem(RECENT_VISITS_KEY, JSON.stringify(visits.slice(0, MAX_RECENT_VISITS)));
  } catch { /* ignore */ }
}

export default function Sidebar({ currentPath, onNavigate, activeModule }: { currentPath: string; onNavigate: (path: string) => void; activeModule?: string }) {
  const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>({});
  const pathNameMap = useMemo(() => buildPathNameMap(fullCatalog), []);
  const [recentVisits, setRecentVisits] = useState<{ name: string; path: string }[]>([]);

  useEffect(() => {
    setRecentVisits(loadRecentVisits());
  }, []);

  useEffect(() => {
    const counts: Record<string, number> = {};

    Promise.allSettled([
      homeApi.pendingApprovalCount().then(data => {
        if (data.count > 0) {
          counts['/approval'] = data.count;
          counts['/approval/todo'] = data.count;
        }
      }),
      leaveApi.list({ page: '1', pageSize: '100' }).then(res => {
        const pending = (res.data || []).filter((l: { status: string }) => l.status === '待审批').length;
        if (pending > 0) {
          counts['/attendance'] = pending;
        }
      }),
      notificationApi.list().then(res => {
        const unread = (res.data || []).filter((n: { read: boolean }) => !n.read).length;
        if (unread > 0) {
          counts['/notifications'] = unread;
        }
      }),
    ]).then(() => setBadgeCounts(counts));
  }, []);

  const getActiveCategory = (path: string): string | null => {
    for (const cat of fullCatalog) {
      for (const item of cat.items) {
        if (path.startsWith(item.path)) return cat.name;
        if (item.children?.some(c => path.startsWith(c.path))) return cat.name;
      }
    }
    return null;
  };

  const _activeCategory = getActiveCategory(currentPath);
  const visibleCatalog = activeModule
    ? fullCatalog.filter(cat => cat.name === activeModule)
    : fullCatalog;
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set(fullCatalog.map(c => c.name)));
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllMenu, setShowAllMenu] = useState(false);

  const toggleCategory = (name: string) => {
    setExpandedMenus(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const isActive = (path: string) => currentPath.startsWith(path);

  const handleNavigate = (path: string) => {
    const name = pathNameMap[path] || path.split('/').pop() || path;
    saveRecentVisit(path, name);
    setRecentVisits(loadRecentVisits());
    onNavigate(path);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-mini" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="28" height="28" viewBox="0 0 36 36">
            <rect width="36" height="36" rx="6" fill="var(--primary-color)"/>
            <text x="18" y="24" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">i</text>
          </svg>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'white', letterSpacing: 0.5 }}>iTalent</span>
        </div>
        <button className="all-menu-btn" onClick={() => setShowAllMenu(!showAllMenu)}>
          {showAllMenu ? '关闭菜单' : '全部菜单'}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
        </button>
      </div>

      <div className="sidebar-search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <input
          type="text"
          placeholder="搜索菜单"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <nav className="sidebar-nav" role="navigation" aria-label="主导航菜单">
        {visibleCatalog
          .filter(cat => !searchQuery || (() => {
            const q = searchQuery.toLowerCase();
            return cat.name.toLowerCase().includes(q) || cat.items.some(item => {
              if (item.name.toLowerCase().includes(q)) return true;
              return item.children?.some(c => c.name.toLowerCase().includes(q));
            });
          })())
          .map((category, categoryIdx) => {
          const q = searchQuery.toLowerCase();
          const catItems = category.items.filter(item => {
            if (!q) return true;
            if (category.name.toLowerCase().includes(q)) return true;
            if (item.name.toLowerCase().includes(q)) return true;
            if (item.children?.some(c => c.name.toLowerCase().includes(q))) return true;
            return false;
          });
          if (catItems.length === 0) return null;

          const allExpanded = q && catItems.length > 0;

          return (
          <div key={categoryIdx + '-' + category.name} className="nav-category" role="region" aria-label={category.name}>
            <div
              className="nav-category-title"
              onClick={() => toggleCategory(category.name)}
            >
              <span className="category-icon"><SidebarIcon name={category.name} /></span>
              <span>{category.name}</span>
              <svg
                className={`category-arrow ${expandedMenus.has(category.name) || allExpanded ? 'open' : ''}`}
                width="12" height="12" viewBox="0 0 24 24" fill="currentColor"
              >
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </div>
            {(expandedMenus.has(category.name) || allExpanded) && (
              <div className="nav-items">
                {catItems.map((item, itemIdx) => {
                  const highlight = q && item.name.toLowerCase().includes(q);
                  return (
                  <div key={category.name + '-' + itemIdx + '-' + item.name}>
                    <div
                      className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={() => {
                        if (item.children) {
                          toggleCategory(item.name);
                        } else {
                          handleNavigate(item.path);
                        }
                      }}
                    >
                      <span style={highlight ? { color: 'var(--primary-color)', fontWeight: 500 } : undefined}>
                        {item.name}
                      </span>
                      {(badgeCounts[item.path] ?? 0) > 0 && (
                        <span style={{
                          marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                          background: 'var(--danger)', color: 'white', fontWeight: 500, lineHeight: '18px'
                        }}>{badgeCounts[item.path]}</span>
                      )}
                      {item.children && (
                        <svg
                          className={`item-arrow ${expandedMenus.has(item.name) || (q && item.children.some(c => c.name.toLowerCase().includes(q))) ? 'open' : ''}`}
                          width="10" height="10" viewBox="0 0 24 24" fill="currentColor"
                        >
                          <path d="M7 10l5 5 5-5z"/>
                        </svg>
                      )}
                    </div>
                    {item.children && (expandedMenus.has(item.name) || (q && item.children.some(c => c.name.toLowerCase().includes(q)))) && (
                      <div className="nav-subitems">
                        {item.children.filter(c => !q || c.name.toLowerCase().includes(q) || item.name.toLowerCase().includes(q) || category.name.toLowerCase().includes(q)).map((child, childIdx) => (
                          <div
                            key={category.name + '-' + itemIdx + '-' + childIdx + '-' + child.name}
                            className={`nav-subitem ${isActive(child.path) ? 'active' : ''}`}
                            onClick={() => handleNavigate(child.path)}
                            style={q && child.name.toLowerCase().includes(q) ? { color: 'var(--primary-color)', fontWeight: 500 } : undefined}
                          >
                            {child.name}
                            {(badgeCounts[child.path] ?? 0) > 0 && (
                              <span style={{
                                marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                                background: 'var(--danger)', color: 'white', fontWeight: 500, lineHeight: '18px'
                              }}>{badgeCounts[child.path]}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )})}
              </div>
            )}
          </div>
        )})}
      </nav>

      {showAllMenu && (
        <>
          <div className="sidebar-overlay" onClick={() => setShowAllMenu(false)} />
          <div style={{
            position: 'absolute', left: 240, top: 0, width: 320, maxHeight: 'calc(100vh - 60px)',
            background: 'white', borderRadius: '0 8px 8px 0', boxShadow: '8px 0 30px rgba(0,0,0,0.12)',
            zIndex: 100, overflow: 'hidden', display: 'flex', flexDirection: 'column'
          }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>全部菜单</span>
              <button onClick={() => setShowAllMenu(false)} style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: 'var(--text-muted)', padding: 0, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)">
                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                </svg>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>最近访问</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {recentVisits.map(item => (
                  <span key={item.path} onClick={() => { handleNavigate(item.path); setShowAllMenu(false); }}
                    style={{
                      padding: '3px 10px', fontSize: 12, cursor: 'pointer', borderRadius: 3,
                      background: 'var(--bg-hover)', color: 'var(--text-secondary)', whiteSpace: 'nowrap'
                    }}>{item.name}</span>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: '0 0 8px 0' }}>
              {fullCatalog.map((cat, catIdx) => {
                const q = searchQuery.toLowerCase();
                const catItems = cat.items.filter(item => {
                  if (!q) return true;
                  if (cat.name.toLowerCase().includes(q)) return true;
                  if (item.name.toLowerCase().includes(q)) return true;
                  if (item.children?.some(c => c.name.toLowerCase().includes(q))) return true;
                  return false;
                });
                if (catItems.length === 0) return null;

                const allExpanded = !!(q && catItems.length > 0);

                return (
                <div key={catIdx + '-' + cat.name} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                  <div
                    style={{
                      display: 'flex', alignItems: 'center', padding: '10px 16px', cursor: 'pointer',
                      fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', gap: 6
                    }}
                    onClick={() => toggleCategory(cat.name)}
                  >
                    <SidebarIcon name={cat.name} />
                    <span style={{ flex: 1 }}>{cat.name}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--text-muted)"
                      style={{ transform: expandedMenus.has(cat.name) || allExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                      <path d="M7 10l5 5 5-5z"/>
                    </svg>
                  </div>
                  {(expandedMenus.has(cat.name) || allExpanded) && (
                    <div style={{ padding: '0 16px 8px' }}>
                      {catItems.map((item, itemIdx) => (
                        <div key={cat.name + '-' + itemIdx + '-' + item.name}>
                          <div
                            style={{
                              display: 'flex', alignItems: 'center', padding: '6px 12px', fontSize: 13,
                              cursor: 'pointer', borderRadius: 4,
                              color: isActive(item.path) ? 'var(--primary-color)' : 'var(--text-secondary)',
                              background: isActive(item.path) ? 'var(--primary-light)' : 'transparent',
                            }}
                            onClick={() => { handleNavigate(item.path); setShowAllMenu(false); }}
                          >
                            <span style={{ flex: 1 }}>{item.name}</span>
                            {(badgeCounts[item.path] ?? 0) > 0 && (
                              <span style={{ marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11, background: 'var(--danger)', color: 'white', fontWeight: 500, lineHeight: '18px' }}>{badgeCounts[item.path]}</span>
                            )}
                          </div>
                          {item.children?.map((child, childIdx) => (
                            <div key={cat.name + '-' + itemIdx + '-' + childIdx + '-' + child.name}
                              style={{
                                padding: '5px 12px 5px 28px', fontSize: 12, cursor: 'pointer', borderRadius: 4,
                                color: isActive(child.path) ? 'var(--primary-color)' : 'var(--text-muted)',
                                background: isActive(child.path) ? 'var(--primary-light)' : 'transparent'
                              }}
                              onClick={() => { handleNavigate(child.path); setShowAllMenu(false); }}
                            >
                              {child.name}
                              {(badgeCounts[child.path] ?? 0) > 0 && (
                                <span style={{ marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11, background: 'var(--danger)', color: 'white', fontWeight: 500, lineHeight: '18px' }}>{badgeCounts[child.path]}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )})}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
