"use strict";

const ccDetailReplyType = protobuf.parse(ccDetailProto, { keepCase: true })
    .root.resolveAll().lookupType("MSS.CC.ClientTrainDetailReply");

function readCcDetailHex(text) {
    const input = text.trim();
    if (!input) throw new Error("请先输入 ccDetail 响应的十六进制数据。");
    if (/[^0-9a-f\s]/i.test(input)) {
        throw new Error("输入中含有非十六进制字符，仅支持 0–9、A–F 和空白分隔符。");
    }
    const chunks = input.split(/\s+/);
    if (chunks.some(chunk => chunk.length % 2 !== 0)) {
        throw new Error("每个字节需要两位十六进制数，请检查缺失的半个字节或空格位置。");
    }
    const hex = chunks.join("");
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

// protobuf.js reads embedded messages from the same buffer as their parent.
// Check each declared boundary before decoding so a bad length cannot consume the next field.
function validateCcDetailWire(bytes) {
    let position = 0;

    function fail(message) {
        throw new Error(`字节偏移 ${position}：${message}`);
    }

    // Tags and lengths are uint32. Scalar varints can use 64 bits and only need skipping here.
    function readVarint(end, maxBytes = 5) {
        let value = 0;
        for (let i = 0; i < maxBytes; i++) {
            if (position >= end) fail("变长整数被截断。");
            const byte = bytes[position++];
            if (i === maxBytes - 1 && byte > (maxBytes === 5 ? 15 : 1)) {
                fail("变长整数超出编码范围。");
            }
            if (maxBytes === 5) value += (byte & 127) * 2 ** (7 * i);
            if (byte < 128) return value;
        }
    }

    function skipScalar(wire, end) {
        if (wire === 0) {
            readVarint(end, 10);
        } else {
            const size = wire === 1 ? 8 : 4;
            if (end - position < size) fail("定长字段被截断。");
            position += size;
        }
    }

    function checkMessage(type, end, group = 0, depth = 0) {
        if (depth > 100) fail("消息嵌套过深。");
        while (position < end) {
            const tag = readVarint(end);
            const id = tag >>> 3;
            const wire = tag & 7;
            if (!id || wire > 5) fail("无效的 Protobuf 字段标记。");
            if (wire === 4) {
                if (id !== group) fail("分组结束标记与起始标记不匹配。");
                return;
            }

            const field = type?.fieldsById[id];
            const nestedType = field?.resolvedType instanceof protobuf.Type ? field.resolvedType : null;
            const expectedWire = field && (nestedType ? 2 : protobuf.types.basic[field.type] ?? 0);
            const packed = wire === 2 && field?.repeated && expectedWire !== 2;
            if (field && wire !== expectedWire && !packed) {
                fail(`字段 ${type.name}.${field.name} 的编码类型错误（收到 ${wire}，预期 ${expectedWire}）。`);
            }

            if (wire === 2) {
                const length = readVarint(end);
                const fieldEnd = position + length;
                if (fieldEnd > end) fail(`字段 ${field?.name || id} 的长度超出消息边界。`);
                if (nestedType) checkMessage(nestedType, fieldEnd, 0, depth + 1);
                if (packed) {
                    while (position < fieldEnd) skipScalar(expectedWire, fieldEnd);
                }
                position = fieldEnd;
            } else if (wire === 3) {
                checkMessage(null, end, id, depth + 1);
            } else {
                skipScalar(wire, end);
            }
        }
        if (group) fail("分组缺少结束标记。");
    }

    checkMessage(ccDetailReplyType, bytes.length);
}

function decodeCcDetailHex(text) {
    const bytes = readCcDetailHex(text);
    validateCcDetailWire(bytes);
    const message = ccDetailReplyType.decode(bytes);
    return {
        byteLength: bytes.length,
        data: ccDetailReplyType.toObject(message, { longs: String, enums: String, bytes: String, json: true })
    };
}
