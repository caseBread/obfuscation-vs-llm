function __vm0(code, pool, closures, args) {
    const stack = [];
    let pc = 0;
    while (true) {
        const op = code[pc++];
        switch (op) {
            case 0:
                stack.push(pool[code[pc++]]);
                break;
            case 1:
                stack.push(undefined);
                break;
            case 2:
                stack.push(args[code[pc++]]);
                break;
            case 3:
                args[code[pc++]] = stack[stack.length - 1];
                break;
            case 4:
                stack.push(closures[code[pc++]]());
                break;
            case 43: {
                const receiver = stack[stack.length - 1];
                stack.push(receiver[pool[code[pc++]]]);
                break;
            }
            case 44:
            case 42: {
                const count = code[pc++];
                const args = stack.splice(stack.length - count, count);
                const callee = stack.pop();
                stack.push(op === 44 ? Reflect.apply(callee, stack.pop(), args) : callee(...args));
                break;
            }
            case 5: {
                const key = stack.pop();
                stack.push(stack.pop()[key]);
                break;
            }
            case 6:
                stack.pop();
                break;
            case 7:
                pc = code[pc];
                break;
            case 8: {
                const target = code[pc++];
                if (!stack.pop())
                    pc = target;
                break;
            }
            case 9:
                return stack.pop();
            case 30:
                stack.push(-stack.pop());
                break;
            case 31:
                stack.push(+stack.pop());
                break;
            case 32:
                stack.push(!stack.pop());
                break;
            case 33:
                stack.push(~stack.pop());
                break;
            case 34:
                stack.push(typeof stack.pop());
                break;
            case 35:
                stack.pop();
                stack.push(undefined);
                break;
            case 36: {
                let n = stack.pop();
                stack.push(++n);
                break;
            }
            case 37: {
                let n = stack.pop();
                stack.push(--n);
                break;
            }
            case 38:
                stack.push([]);
                break;
            case 39: {
                const value = stack.pop();
                stack[stack.length - 1].push(value);
                break;
            }
            case 40:
                stack.push({});
                break;
            case 41: {
                const value = stack.pop();
                Object.defineProperty(stack[stack.length - 1], pool[code[pc++]], {
                    value,
                    writable: true,
                    enumerable: true,
                    configurable: true
                });
                break;
            }
            default: {
                const b = stack.pop(), a = stack.pop();
                switch (op) {
                    case 10:
                        stack.push(a + b);
                        break;
                    case 11:
                        stack.push(a - b);
                        break;
                    case 12:
                        stack.push(a * b);
                        break;
                    case 13:
                        stack.push(a / b);
                        break;
                    case 14:
                        stack.push(a % b);
                        break;
                    case 15:
                        stack.push(a ** b);
                        break;
                    case 16:
                        stack.push(a < b);
                        break;
                    case 17:
                        stack.push(a <= b);
                        break;
                    case 18:
                        stack.push(a > b);
                        break;
                    case 19:
                        stack.push(a >= b);
                        break;
                    case 20:
                        stack.push(a == b);
                        break;
                    case 21:
                        stack.push(a != b);
                        break;
                    case 22:
                        stack.push(a === b);
                        break;
                    case 23:
                        stack.push(a !== b);
                        break;
                    case 24:
                        stack.push(a & b);
                        break;
                    case 25:
                        stack.push(a | b);
                        break;
                    case 26:
                        stack.push(a ^ b);
                        break;
                    case 27:
                        stack.push(a << b);
                        break;
                    case 28:
                        stack.push(a >> b);
                        break;
                    case 29:
                        stack.push(a >>> b);
                        break;
                    default:
                        throw Error('Invalid bytecode');
                }
            }
        }
    }
}

// Independent one-row Sokoban movement kernel used as a no-table control.
function move(row, player, delta) {
  return __vm0([7, 101, 1, 9, 2, 3, 9, 2, 1, 9, 2, 0, 2, 3, 2, 2, 10, 5, 0, 0, 23, 8, 4, 7, 7, 2, 0, 2, 3, 5, 0, 1, 22, 8, 4, 7, 10, 2, 1, 9, 2, 0, 2, 3, 5, 0, 2, 22, 8, 25, 7, 37, 2, 1, 9, 2, 3, 2, 0, 0, 3, 5, 19, 8, 40, 7, 52, 2, 1, 9, 2, 3, 0, 4, 16, 8, 55, 7, 67, 2, 1, 9, 2, 2, 0, 5, 30, 23, 8, 70, 7, 79, 2, 2, 0, 5, 23, 8, 70, 7, 82, 2, 1, 2, 2, 10, 3, 3, 6, 7, 92], [".", "$", "#", "length", 0, 1], [], [row, player, delta]);
}

export { move };
