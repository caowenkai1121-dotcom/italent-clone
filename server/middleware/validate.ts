import { Request, Response, NextFunction } from 'express';

interface FieldRule {
  field: string;
  type?: 'string' | 'number' | 'boolean' | 'email';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
}

export function validate(rules: FieldRule[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: string[] = [];
    for (const rule of rules) {
      const value = req.body[rule.field];
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${rule.field} 是必填字段`);
        continue;
      }
      if (value === undefined || value === null || value === '') continue;

      switch (rule.type) {
        case 'number': {
          const num = Number(value);
          if (isNaN(num)) { errors.push(`${rule.field} 必须是数字`); break; }
          if (rule.min !== undefined && num < rule.min) errors.push(`${rule.field} 不能小于 ${rule.min}`);
          if (rule.max !== undefined && num > rule.max) errors.push(`${rule.field} 不能大于 ${rule.max}`);
          break;
        }
        case 'email': {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) errors.push(`${rule.field} 格式不正确`);
          break;
        }
        default: {
          const str = String(value);
          if (rule.minLength && str.length < rule.minLength) errors.push(`${rule.field} 至少 ${rule.minLength} 个字符`);
          if (rule.maxLength && str.length > rule.maxLength) errors.push(`${rule.field} 最多 ${rule.maxLength} 个字符`);
        }
      }
    }
    if (errors.length > 0) {
      return res.status(400).json({ error: '输入验证失败', details: errors });
    }
    next();
  };
}
