import { _decorator, Component, Label, director } from "cc";
import type { YunJianRuntimeHost } from "./runtime-contract";

const { ccclass, property } = _decorator;

@ccclass("YunJianRuntimeBootstrap")
export class YunJianRuntimeBootstrap extends Component {
  @property(Label)
  statusLabel: Label | null = null;

  private host: YunJianRuntimeHost | null = null;

  async start(): Promise<void> {
    const factory = globalThis.__YUNJIAN_CREATE_RUNTIME__;
    if (!factory) {
      this.setStatus("客户端核心尚未打包：请先配置正式版 runtime bundle。");
      return;
    }
    try {
      this.host = factory();
      await this.host.boot("zh-CN");
      this.setStatus("云间小院已启动");
      director.emit("yun-jian-runtime-ready", this.host);
    } catch (error) {
      this.setStatus(error instanceof Error ? error.message : "启动失败");
    }
  }

  get runtimeHost(): YunJianRuntimeHost | null {
    return this.host;
  }

  private setStatus(value: string): void {
    if (this.statusLabel) this.statusLabel.string = value;
  }
}
