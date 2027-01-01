import {Either, Right} from "funfix-core";
import {Future} from "funfix";
import {describe, test} from "vitest";
import {JsonBuilder, JsonSerializer, SerializedApiBase} from "../src";

class NameJsonSerializer extends JsonSerializer<string> {

  static instance: NameJsonSerializer = new NameJsonSerializer();

  fromJson(json: any): string {
    return json['name'];
  }

  toJson(value: string, builder: JsonBuilder): object {
    return builder.add(value, 'name').build();
  }

}

class TestApi extends SerializedApiBase {

  constructor(private response: unknown) {
    super('http://localhost');
  }

  sendRequest(): Future<Either<string, any>> {
    return Future.pure(Right(this.response));
  }

}

function readNames(response: unknown): Promise<string[]> {
  return new TestApi(response)
    .sendRequestListSerialized('/names', 'GET', NameJsonSerializer.instance)
    .map(v => v.toArray())
    .toPromise();
}

describe('SerializedApiBase', () => {
  test('sendRequestListSerialized should succeed with an array', async t => {
    t.expect(await readNames([{name: 'world'}])).toEqual(['world']);
  });

  test('sendRequestListSerialized should succeed with an empty array', async t => {
    t.expect(await readNames([])).toEqual([]);
  });

  test('sendRequestListSerialized should fail with a non array', async t => {
    await t.expect(readNames({name: 'world'})).rejects.toEqual('Expected an array from /names');
    await t.expect(readNames('<html></html>')).rejects.toEqual('Expected an array from /names');
  });
});
