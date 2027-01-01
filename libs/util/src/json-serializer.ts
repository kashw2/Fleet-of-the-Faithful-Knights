import {JsonBuilder} from './json-builder';
import {Option, Try} from "funfix-core";
import {OptionUtils} from "./option-utils";
import {List} from "immutable";

export abstract class JsonSerializer<A> {

  abstract fromJson(json: any): A;

  /**
   * Anything that isn't an array is treated as empty and elements that aren't objects are skipped
   */
  public fromJsonArray(obj: unknown): List<A> {
    return Array.isArray(obj)
      ? OptionUtils.flattenList(List(obj.map(x => this.fromJsonImpl(x))))
      : List();
  }

  public fromJsonImpl(value: unknown): Option<A> {
    return Option.of(value)
      .filter(v => typeof v === 'object' && !Array.isArray(v))
      .map(v => this.fromJson(v));
  }

  public fromJsonString(json: string): Option<A> {
    return Option.of(json)
      .flatMap(v => Try.of(() => JSON.parse(v)).toOption())
      .flatMap(v => this.fromJsonImpl(v));
  }

  abstract toJson(value: A, builder: JsonBuilder): object;

  public toJsonArray(values: A[]): object[] {
    return values.map(v => this.toJson(v, new JsonBuilder()));
  }

  public toJsonImpl(value: A): object {
    return this.toJson(value, new JsonBuilder());
  }

  public toJsonString(value: A): string {
    return JSON.stringify(this.toJson(value, new JsonBuilder()));
  }

  public toJsonStringArray(values: A[]): string {
    return JSON.stringify(this.toJsonArray(values), null, 2);
  }

}
