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

// Independent 15x15 no-table control. An empty cell is null.
function inBounds(r, c) {
  return __vm0([7, 37, 1, 9, 2, 1, 0, 0, 16, 9, 0, 1, 9, 2, 1, 0, 2, 16, 8, 4, 7, 10, 0, 1, 9, 2, 0, 0, 0, 19, 8, 13, 7, 22, 0, 1, 9, 2, 0, 0, 2, 16, 8, 25, 7, 34], [15, false, 0], [], [r, c]);
}
function canPlay(board, r, c) {
  return __vm0([7, 19, 1, 9, 2, 0, 2, 1, 5, 2, 2, 5, 0, 0, 22, 9, 0, 1, 9, 4, 0, 2, 1, 2, 2, 42, 2, 32, 8, 4, 7, 16], [null, false], [() => inBounds], [board, r, c]);
}
function countRay(board, r, c, dr, dc, stone) {
  return __vm0([7, 91, 1, 9, 2, 6, 9, 2, 7, 0, 0, 16, 8, 4, 7, 59, 2, 7, 36, 3, 7, 6, 7, 7, 2, 6, 36, 3, 6, 6, 7, 16, 2, 0, 2, 1, 2, 3, 2, 7, 12, 10, 5, 2, 2, 2, 4, 2, 7, 12, 10, 5, 2, 5, 23, 8, 24, 7, 4, 4, 0, 2, 1, 2, 3, 2, 7, 12, 10, 2, 2, 2, 4, 2, 7, 12, 10, 42, 2, 32, 8, 32, 7, 4, 0, 1, 3, 7, 6, 7, 7, 0, 2, 3, 6, 6, 7, 84], [15, 1, 0], [() => inBounds], [board, r, c, dr, dc, stone]);
}
function lineLength(board, r, c, dr, dc, stone) {
  return __vm0([7, 4, 1, 9, 0, 0, 4, 0, 2, 0, 2, 1, 2, 2, 2, 3, 2, 4, 2, 5, 42, 6, 10, 4, 0, 2, 0, 2, 1, 2, 2, 2, 3, 30, 2, 4, 30, 2, 5, 42, 6, 10, 9], [1], [() => countRay], [board, r, c, dr, dc, stone]);
}
function wins(board, r, c, stone) {
  return __vm0([7, 136, 1, 9, 4, 0, 2, 0, 2, 1, 2, 2, 0, 0, 0, 0, 30, 2, 3, 42, 6, 0, 1, 19, 9, 0, 2, 9, 4, 0, 2, 0, 2, 1, 2, 2, 0, 0, 0, 0, 2, 3, 42, 6, 0, 1, 19, 8, 4, 7, 25, 0, 2, 9, 4, 0, 2, 0, 2, 1, 2, 2, 0, 3, 0, 0, 2, 3, 42, 6, 0, 1, 19, 8, 28, 7, 51, 0, 2, 9, 4, 0, 2, 0, 2, 1, 2, 2, 0, 0, 0, 3, 2, 3, 42, 6, 0, 1, 19, 8, 54, 7, 77, 0, 4, 9, 2, 0, 2, 1, 5, 2, 2, 5, 2, 3, 23, 8, 80, 7, 103, 0, 4, 9, 2, 3, 0, 5, 22, 8, 106, 7, 121, 0, 4, 9, 4, 1, 2, 1, 2, 2, 42, 2, 32, 8, 124, 7, 133], [1, 5, true, 0, false, null], [() => lineLength, () => inBounds], [board, r, c, stone]);
}

export { canPlay, countRay, inBounds, lineLength, wins };
