/**
 * Xavv WAProto bridge.
 * The generated schema is supplied by the separately maintained
 * @wppconnect/wa-proto package; this bridge does not implement a socket.
 */
import waProtoPackage from '@wppconnect/wa-proto';

const { waproto } = waProtoPackage;

export const proto = waproto;
export { waproto };
export default proto;
