export const runtimeId = 'vite-plugin-obfuscate-vm/runtime'

export const enum Op {
  Constant,
  Undefined,
  Load,
  Store,
  Capture,
  Get,
  Pop,
  Jump,
  Unless,
  Return,
  Add,
  Sub,
  Mul,
  Div,
  Mod,
  Pow,
  Lt,
  Le,
  Gt,
  Ge,
  Eq,
  Ne,
  StrictEq,
  StrictNe,
  And,
  Or,
  Xor,
  Shl,
  Shr,
  Ushr,
  Neg,
  Pos,
  Not,
  Invert,
  Typeof,
  Void,
  Increment,
  Decrement,
  NewArray,
  Append,
  NewObject,
  Define,
  Call,
  Method,
  CallMethod
}

// Self-contained: this compiled function is also the body of the shared virtual ESM.
// Dynamic JS operands intentionally use the host language's coercion semantics.
export function __vm0(code: number[], pool: unknown[], closures: (() => unknown)[], args: any[]) {
  const stack: any[] = []
  let pc = 0
  while (true) {
    const op = code[pc++]
    switch (op) {
      case Op.Constant:
        stack.push(pool[code[pc++]])
        break
      case Op.Undefined:
        stack.push(undefined)
        break
      case Op.Load:
        stack.push(args[code[pc++]])
        break
      case Op.Store:
        args[code[pc++]] = stack[stack.length - 1]
        break
      case Op.Capture:
        stack.push(closures[code[pc++]]())
        break
      case Op.Method: {
        const receiver = stack[stack.length - 1]
        stack.push(receiver[pool[code[pc++]] as string])
        break
      }
      case Op.CallMethod:
      case Op.Call: {
        const count = code[pc++]
        const args = stack.splice(stack.length - count, count)
        const callee = stack.pop()
        stack.push(op === Op.CallMethod ? Reflect.apply(callee, stack.pop(), args) : callee(...args))
        break
      }
      case Op.Get: {
        const key = stack.pop()
        stack.push(stack.pop()[key])
        break
      }
      case Op.Pop:
        stack.pop()
        break
      case Op.Jump:
        pc = code[pc]
        break
      case Op.Unless: {
        const target = code[pc++]
        if (!stack.pop()) pc = target
        break
      }
      case Op.Return:
        return stack.pop()
      case Op.Neg:
        stack.push(-stack.pop())
        break
      case Op.Pos:
        stack.push(+stack.pop())
        break
      case Op.Not:
        stack.push(!stack.pop())
        break
      case Op.Invert:
        stack.push(~stack.pop())
        break
      case Op.Typeof:
        stack.push(typeof stack.pop())
        break
      case Op.Void:
        stack.pop()
        stack.push(undefined)
        break
      case Op.Increment: {
        let n = stack.pop()
        stack.push(++n)
        break
      }
      case Op.Decrement: {
        let n = stack.pop()
        stack.push(--n)
        break
      }
      case Op.NewArray:
        stack.push([])
        break
      case Op.Append: {
        const value = stack.pop()
        stack[stack.length - 1].push(value)
        break
      }
      case Op.NewObject:
        stack.push({})
        break
      case Op.Define: {
        const value = stack.pop()
        Object.defineProperty(stack[stack.length - 1], pool[code[pc++]] as string, {
          value,
          writable: true,
          enumerable: true,
          configurable: true
        })
        break
      }
      default: {
        const b = stack.pop(),
          a = stack.pop()
        switch (op) {
          case Op.Add:
            stack.push(a + b)
            break
          case Op.Sub:
            stack.push(a - b)
            break
          case Op.Mul:
            stack.push(a * b)
            break
          case Op.Div:
            stack.push(a / b)
            break
          case Op.Mod:
            stack.push(a % b)
            break
          case Op.Pow:
            stack.push(a ** b)
            break
          case Op.Lt:
            stack.push(a < b)
            break
          case Op.Le:
            stack.push(a <= b)
            break
          case Op.Gt:
            stack.push(a > b)
            break
          case Op.Ge:
            stack.push(a >= b)
            break
          case Op.Eq:
            stack.push(a == b)
            break
          case Op.Ne:
            stack.push(a != b)
            break
          case Op.StrictEq:
            stack.push(a === b)
            break
          case Op.StrictNe:
            stack.push(a !== b)
            break
          case Op.And:
            stack.push(a & b)
            break
          case Op.Or:
            stack.push(a | b)
            break
          case Op.Xor:
            stack.push(a ^ b)
            break
          case Op.Shl:
            stack.push(a << b)
            break
          case Op.Shr:
            stack.push(a >> b)
            break
          case Op.Ushr:
            stack.push(a >>> b)
            break
          default:
            throw Error('Invalid bytecode')
        }
      }
    }
  }
}
export const runtimeSource = 'export ' + __vm0.toString()
