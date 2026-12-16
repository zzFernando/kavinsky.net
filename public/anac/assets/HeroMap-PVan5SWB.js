import{r as C,j as _}from"./index-DmaAk4F5.js";import{l as J,n as Q,r as tt,L as j,p as H,a as W,U as I,M as D,G as et,d as ot,m as T,b as it,H as nt}from"./heatmap-layer-5UrQKhkZ.js";import{m as U}from"./mapRegistry-DJym-3x4.js";const G=`layout(std140) uniform floatColorsUniforms {
  float useByteColors;
} floatColors;

vec3 floatColors_normalize(vec3 inputColor) {
  return floatColors.useByteColors > 0.5 ? inputColor / 255.0 : inputColor;
}

vec4 floatColors_normalize(vec4 inputColor) {
  return floatColors.useByteColors > 0.5 ? inputColor / 255.0 : inputColor;
}

vec4 floatColors_premultiplyAlpha(vec4 inputColor) {
  return vec4(inputColor.rgb * inputColor.a, inputColor.a);
}

vec4 floatColors_unpremultiplyAlpha(vec4 inputColor) {
  return inputColor.a > 0.0 ? vec4(inputColor.rgb / inputColor.a, inputColor.a) : vec4(0.0);
}

vec4 floatColors_premultiply_alpha(vec4 inputColor) {
  return floatColors_premultiplyAlpha(inputColor);
}

vec4 floatColors_unpremultiply_alpha(vec4 inputColor) {
  return floatColors_unpremultiplyAlpha(inputColor);
}
`,rt=`struct floatColorsUniforms {
  useByteColors: f32
};

@group(0) @binding(auto) var<uniform> floatColors : floatColorsUniforms;

fn floatColors_normalize(inputColor: vec3<f32>) -> vec3<f32> {
  return select(inputColor, inputColor / 255.0, floatColors.useByteColors > 0.5);
}

fn floatColors_normalize4(inputColor: vec4<f32>) -> vec4<f32> {
  return select(inputColor, inputColor / 255.0, floatColors.useByteColors > 0.5);
}

fn floatColors_premultiplyAlpha(inputColor: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(inputColor.rgb * inputColor.a, inputColor.a);
}

fn floatColors_unpremultiplyAlpha(inputColor: vec4<f32>) -> vec4<f32> {
  return select(
    vec4<f32>(0.0),
    vec4<f32>(inputColor.rgb / inputColor.a, inputColor.a),
    inputColor.a > 0.0
  );
}

fn floatColors_premultiply_alpha(inputColor: vec4<f32>) -> vec4<f32> {
  return floatColors_premultiplyAlpha(inputColor);
}

fn floatColors_unpremultiply_alpha(inputColor: vec4<f32>) -> vec4<f32> {
  return floatColors_unpremultiplyAlpha(inputColor);
}
`,V={name:"floatColors",props:{},uniforms:{},vs:G,fs:G,source:rt,uniformTypes:{useByteColors:"f32"},defaultUniforms:{useByteColors:!0}},k=`precision highp int;

// #if (defined(SHADER_TYPE_FRAGMENT) && defined(LIGHTING_FRAGMENT)) || (defined(SHADER_TYPE_VERTEX) && defined(LIGHTING_VERTEX))
struct AmbientLight {
  vec3 color;
};

struct PointLight {
  vec3 color;
  vec3 position;
  vec3 attenuation; // 2nd order x:Constant-y:Linear-z:Exponential
};

struct SpotLight {
  vec3 color;
  vec3 position;
  vec3 direction;
  vec3 attenuation;
  vec2 coneCos;
};

struct DirectionalLight {
  vec3 color;
  vec3 direction;
};

struct UniformLight {
  vec3 color;
  vec3 position;
  vec3 direction;
  vec3 attenuation;
  vec2 coneCos;
};

layout(std140) uniform lightingUniforms {
  int enabled;
  int directionalLightCount;
  int pointLightCount;
  int spotLightCount;
  vec3 ambientColor;
  UniformLight lights[5];
} lighting;

PointLight lighting_getPointLight(int index) {
  UniformLight light = lighting.lights[index];
  return PointLight(light.color, light.position, light.attenuation);
}

SpotLight lighting_getSpotLight(int index) {
  UniformLight light = lighting.lights[lighting.pointLightCount + index];
  return SpotLight(light.color, light.position, light.direction, light.attenuation, light.coneCos);
}

DirectionalLight lighting_getDirectionalLight(int index) {
  UniformLight light =
    lighting.lights[lighting.pointLightCount + lighting.spotLightCount + index];
  return DirectionalLight(light.color, light.direction);
}

float getPointLightAttenuation(PointLight pointLight, float distance) {
  return pointLight.attenuation.x
       + pointLight.attenuation.y * distance
       + pointLight.attenuation.z * distance * distance;
}

float getSpotLightAttenuation(SpotLight spotLight, vec3 positionWorldspace) {
  vec3 light_direction = normalize(positionWorldspace - spotLight.position);
  float coneFactor = smoothstep(
    spotLight.coneCos.y,
    spotLight.coneCos.x,
    dot(normalize(spotLight.direction), light_direction)
  );
  float distanceAttenuation = getPointLightAttenuation(
    PointLight(spotLight.color, spotLight.position, spotLight.attenuation),
    distance(spotLight.position, positionWorldspace)
  );
  return distanceAttenuation / max(coneFactor, 0.0001);
}

// #endif
`,st=`// #if (defined(SHADER_TYPE_FRAGMENT) && defined(LIGHTING_FRAGMENT)) || (defined(SHADER_TYPE_VERTEX) && defined(LIGHTING_VERTEX))
const MAX_LIGHTS: i32 = 5;

struct AmbientLight {
  color: vec3<f32>,
};

struct PointLight {
  color: vec3<f32>,
  position: vec3<f32>,
  attenuation: vec3<f32>, // 2nd order x:Constant-y:Linear-z:Exponential
};

struct SpotLight {
  color: vec3<f32>,
  position: vec3<f32>,
  direction: vec3<f32>,
  attenuation: vec3<f32>,
  coneCos: vec2<f32>,
};

struct DirectionalLight {
  color: vec3<f32>,
  direction: vec3<f32>,
};

struct UniformLight {
  color: vec3<f32>,
  position: vec3<f32>,
  direction: vec3<f32>,
  attenuation: vec3<f32>,
  coneCos: vec2<f32>,
};

struct lightingUniforms {
  enabled: i32,
  directionalLightCount: i32,
  pointLightCount: i32,
  spotLightCount: i32,
  ambientColor: vec3<f32>,
  lights: array<UniformLight, 5>,
};

@group(2) @binding(auto) var<uniform> lighting : lightingUniforms;

fn lighting_getPointLight(index: i32) -> PointLight {
  let light = lighting.lights[index];
  return PointLight(light.color, light.position, light.attenuation);
}

fn lighting_getSpotLight(index: i32) -> SpotLight {
  let light = lighting.lights[lighting.pointLightCount + index];
  return SpotLight(light.color, light.position, light.direction, light.attenuation, light.coneCos);
}

fn lighting_getDirectionalLight(index: i32) -> DirectionalLight {
  let light = lighting.lights[lighting.pointLightCount + lighting.spotLightCount + index];
  return DirectionalLight(light.color, light.direction);
}

fn getPointLightAttenuation(pointLight: PointLight, distance: f32) -> f32 {
  return pointLight.attenuation.x
       + pointLight.attenuation.y * distance
       + pointLight.attenuation.z * distance * distance;
}

fn getSpotLightAttenuation(spotLight: SpotLight, positionWorldspace: vec3<f32>) -> f32 {
  let lightDirection = normalize(positionWorldspace - spotLight.position);
  let coneFactor = smoothstep(
    spotLight.coneCos.y,
    spotLight.coneCos.x,
    dot(normalize(spotLight.direction), lightDirection)
  );
  let distanceAttenuation = getPointLightAttenuation(
    PointLight(spotLight.color, spotLight.position, spotLight.attenuation),
    distance(spotLight.position, positionWorldspace)
  );
  return distanceAttenuation / max(coneFactor, 0.0001);
}
`,x=5,at={color:"vec3<f32>",position:"vec3<f32>",direction:"vec3<f32>",attenuation:"vec3<f32>",coneCos:"vec2<f32>"},B={props:{},uniforms:{},name:"lighting",defines:{},uniformTypes:{enabled:"i32",directionalLightCount:"i32",pointLightCount:"i32",spotLightCount:"i32",ambientColor:"vec3<f32>",lights:[at,x]},defaultUniforms:b(),bindingLayout:[{name:"lighting",group:2}],firstBindingSlot:0,source:st,vs:k,fs:k,getUniforms:lt};function lt(t,o={}){if(t=t&&{...t},!t)return b();t.lights&&(t={...t,...gt(t.lights),lights:void 0});const{useByteColors:i,ambientLight:s,pointLights:n,spotLights:r,directionalLights:a}=t||{};if(!(s||n&&n.length>0||r&&r.length>0||a&&a.length>0))return{...b(),enabled:0};const l={...b(),...ct({useByteColors:i,ambientLight:s,pointLights:n,spotLights:r,directionalLights:a})};return t.enabled!==void 0&&(l.enabled=t.enabled?1:0),l}function ct({useByteColors:t,ambientLight:o,pointLights:i=[],spotLights:s=[],directionalLights:n=[]}){const r=Z();let a=0,c=0,l=0,u=0;for(const e of i){if(a>=x)break;r[a]={...r[a],color:P(e,t),position:e.position,attenuation:e.attenuation||[1,0,0]},a++,c++}for(const e of s){if(a>=x)break;r[a]={...r[a],color:P(e,t),position:e.position,direction:e.direction,attenuation:e.attenuation||[1,0,0],coneCos:dt(e)},a++,l++}for(const e of n){if(a>=x)break;r[a]={...r[a],color:P(e,t),direction:e.direction},a++,u++}return i.length+s.length+n.length>x&&J.warn(`MAX_LIGHTS exceeded, truncating to ${x}`)(),{ambientColor:P(o,t),directionalLightCount:u,pointLightCount:c,spotLightCount:l,lights:r}}function gt(t){const o={pointLights:[],spotLights:[],directionalLights:[]};for(const i of t||[])switch(i.type){case"ambient":o.ambientLight=i;break;case"directional":o.directionalLights?.push(i);break;case"point":o.pointLights?.push(i);break;case"spot":o.spotLights?.push(i);break}return o}function P(t={},o){const{color:i=[0,0,0],intensity:s=1}=t;return Q(i,tt(o,!0)).map(r=>r*s)}function b(){return{enabled:1,directionalLightCount:0,pointLightCount:0,spotLightCount:0,ambientColor:[.1,.1,.1],lights:Z()}}function Z(){return Array.from({length:x},()=>ut())}function ut(){return{color:[1,1,1],position:[1,1,2],direction:[1,1,1],attenuation:[1,0,0],coneCos:[1,0]}}function dt(t){const o=t.innerConeAngle??0,i=t.outerConeAngle??Math.PI/4;return[Math.cos(o),Math.cos(i)]}const $=`layout(std140) uniform phongMaterialUniforms {
  uniform bool unlit;
  uniform float ambient;
  uniform float diffuse;
  uniform float shininess;
  uniform vec3  specularColor;
} material;
`,X=`layout(std140) uniform phongMaterialUniforms {
  uniform bool unlit;
  uniform float ambient;
  uniform float diffuse;
  uniform float shininess;
  uniform vec3  specularColor;
} material;

vec3 lighting_getLightColor(vec3 surfaceColor, vec3 light_direction, vec3 view_direction, vec3 normal_worldspace, vec3 color) {
  vec3 halfway_direction = normalize(light_direction + view_direction);
  float lambertian = dot(light_direction, normal_worldspace);
  float specular = 0.0;
  if (lambertian > 0.0) {
    float specular_angle = max(dot(normal_worldspace, halfway_direction), 0.0);
    specular = pow(specular_angle, material.shininess);
  }
  lambertian = max(lambertian, 0.0);
  return (lambertian * material.diffuse * surfaceColor + specular * floatColors_normalize(material.specularColor)) * color;
}

vec3 lighting_getLightColor(vec3 surfaceColor, vec3 cameraPosition, vec3 position_worldspace, vec3 normal_worldspace) {
  vec3 lightColor = surfaceColor;

  if (material.unlit) {
    return surfaceColor;
  }

  if (lighting.enabled == 0) {
    return lightColor;
  }

  vec3 view_direction = normalize(cameraPosition - position_worldspace);
  lightColor = material.ambient * surfaceColor * lighting.ambientColor;

  for (int i = 0; i < lighting.pointLightCount; i++) {
    PointLight pointLight = lighting_getPointLight(i);
    vec3 light_position_worldspace = pointLight.position;
    vec3 light_direction = normalize(light_position_worldspace - position_worldspace);
    float light_attenuation = getPointLightAttenuation(pointLight, distance(light_position_worldspace, position_worldspace));
    lightColor += lighting_getLightColor(surfaceColor, light_direction, view_direction, normal_worldspace, pointLight.color / light_attenuation);
  }

  for (int i = 0; i < lighting.spotLightCount; i++) {
    SpotLight spotLight = lighting_getSpotLight(i);
    vec3 light_position_worldspace = spotLight.position;
    vec3 light_direction = normalize(light_position_worldspace - position_worldspace);
    float light_attenuation = getSpotLightAttenuation(spotLight, position_worldspace);
    lightColor += lighting_getLightColor(surfaceColor, light_direction, view_direction, normal_worldspace, spotLight.color / light_attenuation);
  }

  for (int i = 0; i < lighting.directionalLightCount; i++) {
    DirectionalLight directionalLight = lighting_getDirectionalLight(i);
    lightColor += lighting_getLightColor(surfaceColor, -directionalLight.direction, view_direction, normal_worldspace, directionalLight.color);
  }
  
  return lightColor;
}
`,q=`struct phongMaterialUniforms {
  unlit: u32,
  ambient: f32,
  diffuse: f32,
  shininess: f32,
  specularColor: vec3<f32>,
};

@group(3) @binding(auto) var<uniform> phongMaterial : phongMaterialUniforms;

fn lighting_getLightColor(surfaceColor: vec3<f32>, light_direction: vec3<f32>, view_direction: vec3<f32>, normal_worldspace: vec3<f32>, color: vec3<f32>) -> vec3<f32> {
  let halfway_direction: vec3<f32> = normalize(light_direction + view_direction);
  var lambertian: f32 = dot(light_direction, normal_worldspace);
  var specular: f32 = 0.0;
  if (lambertian > 0.0) {
    let specular_angle = max(dot(normal_worldspace, halfway_direction), 0.0);
    specular = pow(specular_angle, phongMaterial.shininess);
  }
  lambertian = max(lambertian, 0.0);
  return (
    lambertian * phongMaterial.diffuse * surfaceColor +
    specular * floatColors_normalize(phongMaterial.specularColor)
  ) * color;
}

fn lighting_getLightColor2(surfaceColor: vec3<f32>, cameraPosition: vec3<f32>, position_worldspace: vec3<f32>, normal_worldspace: vec3<f32>) -> vec3<f32> {
  var lightColor: vec3<f32> = surfaceColor;

  if (phongMaterial.unlit != 0u) {
    return surfaceColor;
  }

  if (lighting.enabled == 0) {
    return lightColor;
  }

  let view_direction: vec3<f32> = normalize(cameraPosition - position_worldspace);
  lightColor = phongMaterial.ambient * surfaceColor * lighting.ambientColor;

  for (var i: i32 = 0; i < lighting.pointLightCount; i++) {
    let pointLight: PointLight = lighting_getPointLight(i);
    let light_position_worldspace: vec3<f32> = pointLight.position;
    let light_direction: vec3<f32> = normalize(light_position_worldspace - position_worldspace);
    let light_attenuation = getPointLightAttenuation(
      pointLight,
      distance(light_position_worldspace, position_worldspace)
    );
    lightColor += lighting_getLightColor(
      surfaceColor,
      light_direction,
      view_direction,
      normal_worldspace,
      pointLight.color / light_attenuation
    );
  }

  for (var i: i32 = 0; i < lighting.spotLightCount; i++) {
    let spotLight: SpotLight = lighting_getSpotLight(i);
    let light_position_worldspace: vec3<f32> = spotLight.position;
    let light_direction: vec3<f32> = normalize(light_position_worldspace - position_worldspace);
    let light_attenuation = getSpotLightAttenuation(spotLight, position_worldspace);
    lightColor += lighting_getLightColor(
      surfaceColor,
      light_direction,
      view_direction,
      normal_worldspace,
      spotLight.color / light_attenuation
    );
  }

  for (var i: i32 = 0; i < lighting.directionalLightCount; i++) {
    let directionalLight: DirectionalLight = lighting_getDirectionalLight(i);
    lightColor += lighting_getLightColor(surfaceColor, -directionalLight.direction, view_direction, normal_worldspace, directionalLight.color);
  }  
  
  return lightColor;
}

fn lighting_getSpecularLightColor(cameraPosition: vec3<f32>, position_worldspace: vec3<f32>, normal_worldspace: vec3<f32>) -> vec3<f32>{
  var lightColor = vec3<f32>(0, 0, 0);
  let surfaceColor = vec3<f32>(0, 0, 0);

  if (lighting.enabled != 0) {
    let view_direction = normalize(cameraPosition - position_worldspace);

    for (var i: i32 = 0; i < lighting.pointLightCount; i++) {
      let pointLight: PointLight = lighting_getPointLight(i);
      let light_position_worldspace: vec3<f32> = pointLight.position;
      let light_direction: vec3<f32> = normalize(light_position_worldspace - position_worldspace);
      let light_attenuation = getPointLightAttenuation(
        pointLight,
        distance(light_position_worldspace, position_worldspace)
      );
      lightColor += lighting_getLightColor(
        surfaceColor,
        light_direction,
        view_direction,
        normal_worldspace,
        pointLight.color / light_attenuation
      );
    }

    for (var i: i32 = 0; i < lighting.spotLightCount; i++) {
      let spotLight: SpotLight = lighting_getSpotLight(i);
      let light_position_worldspace: vec3<f32> = spotLight.position;
      let light_direction: vec3<f32> = normalize(light_position_worldspace - position_worldspace);
      let light_attenuation = getSpotLightAttenuation(spotLight, position_worldspace);
      lightColor += lighting_getLightColor(
        surfaceColor,
        light_direction,
        view_direction,
        normal_worldspace,
        spotLight.color / light_attenuation
      );
    }

    for (var i: i32 = 0; i < lighting.directionalLightCount; i++) {
        let directionalLight: DirectionalLight = lighting_getDirectionalLight(i);
        lightColor += lighting_getLightColor(surfaceColor, -directionalLight.direction, view_direction, normal_worldspace, directionalLight.color);
    }
  }
  return lightColor;
}
`,ht=[38.25,38.25,38.25],K={props:{},name:"gouraudMaterial",bindingLayout:[{name:"gouraudMaterial",group:3}],vs:X.replace("phongMaterial","gouraudMaterial"),fs:$.replace("phongMaterial","gouraudMaterial"),source:q.replaceAll("phongMaterial","gouraudMaterial"),defines:{LIGHTING_VERTEX:!0},dependencies:[B,V],uniformTypes:{unlit:"i32",ambient:"f32",diffuse:"f32",shininess:"f32",specularColor:"vec3<f32>"},defaultUniforms:{unlit:!1,ambient:.35,diffuse:.6,shininess:32,specularColor:ht},getUniforms(t){return{...K.defaultUniforms,...t}}},ft=[38.25,38.25,38.25],Y={name:"phongMaterial",firstBindingSlot:0,bindingLayout:[{name:"phongMaterial",group:3}],dependencies:[B,V],source:q,vs:$,fs:X,defines:{LIGHTING_FRAGMENT:!0},uniformTypes:{unlit:"i32",ambient:"f32",diffuse:"f32",shininess:"f32",specularColor:"vec3<f32>"},defaultUniforms:{unlit:!1,ambient:.35,diffuse:.6,shininess:32,specularColor:ft},getUniforms(t){return{...Y.defaultUniforms,...t}}},O=`layout(std140) uniform arcUniforms {
  bool greatCircle;
  bool useShortestPath;
  float numSegments;
  float widthScale;
  float widthMinPixels;
  float widthMaxPixels;
  highp int widthUnits;
} arc;
`,pt={name:"arc",vs:O,fs:O,uniformTypes:{greatCircle:"f32",useShortestPath:"f32",numSegments:"f32",widthScale:"f32",widthMinPixels:"f32",widthMaxPixels:"f32",widthUnits:"i32"}},mt=`#version 300 es
#define SHADER_NAME arc-layer-vertex-shader
in vec4 instanceSourceColors;
in vec4 instanceTargetColors;
in vec3 instanceSourcePositions;
in vec3 instanceSourcePositions64Low;
in vec3 instanceTargetPositions;
in vec3 instanceTargetPositions64Low;
in vec3 instancePickingColors;
in float instanceWidths;
in float instanceHeights;
in float instanceTilts;
out vec4 vColor;
out vec2 uv;
out float isValid;
float paraboloid(float distance, float sourceZ, float targetZ, float ratio) {
float deltaZ = targetZ - sourceZ;
float dh = distance * instanceHeights;
if (dh == 0.0) {
return sourceZ + deltaZ * ratio;
}
float unitZ = deltaZ / dh;
float p2 = unitZ * unitZ + 1.0;
float dir = step(deltaZ, 0.0);
float z0 = mix(sourceZ, targetZ, dir);
float r = mix(ratio, 1.0 - ratio, dir);
return sqrt(r * (p2 - r)) * dh + z0;
}
vec2 getExtrusionOffset(vec2 line_clipspace, float offset_direction, float width) {
vec2 dir_screenspace = normalize(line_clipspace * project.viewportSize);
dir_screenspace = vec2(-dir_screenspace.y, dir_screenspace.x);
return dir_screenspace * offset_direction * width / 2.0;
}
float getSegmentRatio(float index) {
return smoothstep(0.0, 1.0, index / (arc.numSegments - 1.0));
}
vec3 interpolateFlat(vec3 source, vec3 target, float segmentRatio) {
float distance = length(source.xy - target.xy);
float z = paraboloid(distance, source.z, target.z, segmentRatio);
float tiltAngle = radians(instanceTilts);
vec2 tiltDirection = normalize(target.xy - source.xy);
vec2 tilt = vec2(-tiltDirection.y, tiltDirection.x) * z * sin(tiltAngle);
return vec3(
mix(source.xy, target.xy, segmentRatio) + tilt,
z * cos(tiltAngle)
);
}
float getAngularDist (vec2 source, vec2 target) {
vec2 sourceRadians = radians(source);
vec2 targetRadians = radians(target);
vec2 sin_half_delta = sin((sourceRadians - targetRadians) / 2.0);
vec2 shd_sq = sin_half_delta * sin_half_delta;
float a = shd_sq.y + cos(sourceRadians.y) * cos(targetRadians.y) * shd_sq.x;
return 2.0 * asin(sqrt(a));
}
vec3 interpolateGreatCircle(vec3 source, vec3 target, vec3 source3D, vec3 target3D, float angularDist, float t) {
vec2 lngLat;
if(abs(angularDist - PI) < 0.001) {
lngLat = (1.0 - t) * source.xy + t * target.xy;
} else {
float a = sin((1.0 - t) * angularDist);
float b = sin(t * angularDist);
vec3 p = source3D.yxz * a + target3D.yxz * b;
lngLat = degrees(vec2(atan(p.y, -p.x), atan(p.z, length(p.xy))));
}
float z = paraboloid(angularDist * EARTH_RADIUS, source.z, target.z, t);
return vec3(lngLat, z);
}
void main(void) {
geometry.worldPosition = instanceSourcePositions;
geometry.worldPositionAlt = instanceTargetPositions;
float segmentIndex = float(gl_VertexID / 2);
float segmentSide = mod(float(gl_VertexID), 2.) == 0. ? -1. : 1.;
float segmentRatio = getSegmentRatio(segmentIndex);
float prevSegmentRatio = getSegmentRatio(max(0.0, segmentIndex - 1.0));
float nextSegmentRatio = getSegmentRatio(min(arc.numSegments - 1.0, segmentIndex + 1.0));
float indexDir = mix(-1.0, 1.0, step(segmentIndex, 0.0));
isValid = 1.0;
uv = vec2(segmentRatio, segmentSide);
geometry.uv = uv;
geometry.pickingColor = instancePickingColors;
vec4 curr;
vec4 next;
vec3 source;
vec3 target;
if ((arc.greatCircle || project.projectionMode == PROJECTION_MODE_GLOBE) && project.coordinateSystem == COORDINATE_SYSTEM_LNGLAT) {
source = project_globe_(vec3(instanceSourcePositions.xy, 0.0));
target = project_globe_(vec3(instanceTargetPositions.xy, 0.0));
float angularDist = getAngularDist(instanceSourcePositions.xy, instanceTargetPositions.xy);
vec3 prevPos = interpolateGreatCircle(instanceSourcePositions, instanceTargetPositions, source, target, angularDist, prevSegmentRatio);
vec3 currPos = interpolateGreatCircle(instanceSourcePositions, instanceTargetPositions, source, target, angularDist, segmentRatio);
vec3 nextPos = interpolateGreatCircle(instanceSourcePositions, instanceTargetPositions, source, target, angularDist, nextSegmentRatio);
if (abs(currPos.x - prevPos.x) > 180.0) {
indexDir = -1.0;
isValid = 0.0;
} else if (abs(currPos.x - nextPos.x) > 180.0) {
indexDir = 1.0;
isValid = 0.0;
}
nextPos = indexDir < 0.0 ? prevPos : nextPos;
nextSegmentRatio = indexDir < 0.0 ? prevSegmentRatio : nextSegmentRatio;
if (isValid == 0.0) {
nextPos.x += nextPos.x > 0.0 ? -360.0 : 360.0;
float t = ((currPos.x > 0.0 ? 180.0 : -180.0) - currPos.x) / (nextPos.x - currPos.x);
currPos = mix(currPos, nextPos, t);
segmentRatio = mix(segmentRatio, nextSegmentRatio, t);
}
vec3 currPos64Low = mix(instanceSourcePositions64Low, instanceTargetPositions64Low, segmentRatio);
vec3 nextPos64Low = mix(instanceSourcePositions64Low, instanceTargetPositions64Low, nextSegmentRatio);
curr = project_position_to_clipspace(currPos, currPos64Low, vec3(0.0), geometry.position);
next = project_position_to_clipspace(nextPos, nextPos64Low, vec3(0.0));
} else {
vec3 source_world = instanceSourcePositions;
vec3 target_world = instanceTargetPositions;
if (arc.useShortestPath) {
source_world.x = mod(source_world.x + 180., 360.0) - 180.;
target_world.x = mod(target_world.x + 180., 360.0) - 180.;
float deltaLng = target_world.x - source_world.x;
if (deltaLng > 180.) target_world.x -= 360.;
if (deltaLng < -180.) source_world.x -= 360.;
}
source = project_position(source_world, instanceSourcePositions64Low);
target = project_position(target_world, instanceTargetPositions64Low);
float antiMeridianX = 0.0;
if (arc.useShortestPath) {
if (project.projectionMode == PROJECTION_MODE_WEB_MERCATOR_AUTO_OFFSET) {
antiMeridianX = -(project.coordinateOrigin.x + 180.) / 360. * TILE_SIZE;
}
float thresholdRatio = (antiMeridianX - source.x) / (target.x - source.x);
if (prevSegmentRatio <= thresholdRatio && nextSegmentRatio > thresholdRatio) {
isValid = 0.0;
indexDir = sign(segmentRatio - thresholdRatio);
segmentRatio = thresholdRatio;
}
}
nextSegmentRatio = indexDir < 0.0 ? prevSegmentRatio : nextSegmentRatio;
vec3 currPos = interpolateFlat(source, target, segmentRatio);
vec3 nextPos = interpolateFlat(source, target, nextSegmentRatio);
if (arc.useShortestPath) {
if (nextPos.x < antiMeridianX) {
currPos.x += TILE_SIZE;
nextPos.x += TILE_SIZE;
}
}
curr = project_common_position_to_clipspace(vec4(currPos, 1.0));
next = project_common_position_to_clipspace(vec4(nextPos, 1.0));
geometry.position = vec4(currPos, 1.0);
}
float widthPixels = clamp(
project_size_to_pixel(instanceWidths * arc.widthScale, arc.widthUnits),
arc.widthMinPixels, arc.widthMaxPixels
);
vec3 offset = vec3(
getExtrusionOffset((next.xy - curr.xy) * indexDir, segmentSide, widthPixels),
0.0);
DECKGL_FILTER_SIZE(offset, geometry);
DECKGL_FILTER_GL_POSITION(curr, geometry);
gl_Position = curr + vec4(project_pixel_size_to_clipspace(offset.xy), 0.0, 0.0);
vec4 color = mix(instanceSourceColors, instanceTargetColors, segmentRatio);
vColor = vec4(color.rgb, color.a * layer.opacity);
DECKGL_FILTER_COLOR(vColor, geometry);
}
`,vt=`#version 300 es
#define SHADER_NAME arc-layer-fragment-shader
precision highp float;
in vec4 vColor;
in vec2 uv;
in float isValid;
out vec4 fragColor;
void main(void) {
if (isValid == 0.0) {
discard;
}
fragColor = vColor;
geometry.uv = uv;
DECKGL_FILTER_COLOR(fragColor, geometry);
}
`,M=[0,0,0,255],_t={getSourcePosition:{type:"accessor",value:t=>t.sourcePosition},getTargetPosition:{type:"accessor",value:t=>t.targetPosition},getSourceColor:{type:"accessor",value:M},getTargetColor:{type:"accessor",value:M},getWidth:{type:"accessor",value:1},getHeight:{type:"accessor",value:1},getTilt:{type:"accessor",value:0},greatCircle:!1,numSegments:{type:"number",value:50,min:1},widthUnits:"pixels",widthScale:{type:"number",value:1,min:0},widthMinPixels:{type:"number",value:0,min:0},widthMaxPixels:{type:"number",value:Number.MAX_SAFE_INTEGER,min:0}};class z extends j{getBounds(){return this.getAttributeManager()?.getBounds(["instanceSourcePositions","instanceTargetPositions"])}getShaders(){return super.getShaders({vs:mt,fs:vt,modules:[H,W,pt]})}get wrapLongitude(){return!1}initializeState(){this.getAttributeManager().addInstanced({instanceSourcePositions:{size:3,type:"float64",fp64:this.use64bitPositions(),transition:!0,accessor:"getSourcePosition"},instanceTargetPositions:{size:3,type:"float64",fp64:this.use64bitPositions(),transition:!0,accessor:"getTargetPosition"},instanceSourceColors:{size:this.props.colorFormat.length,type:"unorm8",transition:!0,accessor:"getSourceColor",defaultValue:M},instanceTargetColors:{size:this.props.colorFormat.length,type:"unorm8",transition:!0,accessor:"getTargetColor",defaultValue:M},instanceWidths:{size:1,transition:!0,accessor:"getWidth",defaultValue:1},instanceHeights:{size:1,transition:!0,accessor:"getHeight",defaultValue:1},instanceTilts:{size:1,transition:!0,accessor:"getTilt",defaultValue:0}})}updateState(o){super.updateState(o),o.changeFlags.extensionsChanged&&(this.state.model?.destroy(),this.state.model=this._getModel(),this.getAttributeManager().invalidateAll())}draw({uniforms:o}){const{widthUnits:i,widthScale:s,widthMinPixels:n,widthMaxPixels:r,greatCircle:a,wrapLongitude:c,numSegments:l}=this.props,u={numSegments:l,widthUnits:I[i],widthScale:s,widthMinPixels:n,widthMaxPixels:r,greatCircle:a,useShortestPath:c},e=this.state.model;e.shaderInputs.setProps({arc:u}),e.setVertexCount(l*2),e.draw(this.context.renderPass)}_getModel(){return new D(this.context.device,{...this.getShaders(),id:this.props.id,bufferLayout:this.getAttributeManager().getBufferLayouts(),topology:"triangle-strip",isInstanced:!0})}}z.layerName="ArcLayer";z.defaultProps=_t;const Ct={COUNTER_CLOCKWISE:-1};function Lt(t,o,i={}){return xt(t,i)!==o?(Pt(t,i),!0):!1}function xt(t,o={}){return Math.sign(yt(t,o))}const F={x:0,y:1,z:2};function yt(t,o={}){const{start:i=0,end:s=t.length,plane:n="xy"}=o,r=o.size||2;let a=0;const c=F[n[0]],l=F[n[1]];for(let u=i,e=s-r;u<s;u+=r)a+=(t[u+c]-t[e+c])*(t[u+l]+t[e+l]),e=u;return a/2}function Pt(t,o){const{start:i=0,end:s=t.length,size:n=2}=o,r=(s-i)/n,a=Math.floor(r/2);for(let c=0;c<a;++c){const l=i+c*n,u=i+(r-1-c)*n;for(let e=0;e<n;++e){const g=t[l+e];t[l+e]=t[u+e],t[u+e]=g}}}class wt extends et{constructor(o){const{indices:i,attributes:s}=St(o);super({...o,indices:i,attributes:s})}}function St(t){const{radius:o,height:i=1,nradial:s=10}=t;let{vertices:n}=t;n&&(ot.assert(n.length>=s),n=n.flatMap(h=>[h[0],h[1]]),Lt(n,Ct.COUNTER_CLOCKWISE));const r=i>0,a=s+1,c=r?a*3+1:s,l=Math.PI*2/s,u=new Uint16Array(r?s*3*2:0),e=new Float32Array(c*3),g=new Float32Array(c*3);let d=0;if(r){for(let h=0;h<a;h++){const p=h*l,f=h%s,m=Math.sin(p),L=Math.cos(p);for(let v=0;v<2;v++)e[d+0]=n?n[f*2]:L*o,e[d+1]=n?n[f*2+1]:m*o,e[d+2]=(1/2-v)*i,g[d+0]=n?n[f*2]:L,g[d+1]=n?n[f*2+1]:m,d+=3}e[d+0]=e[d-3],e[d+1]=e[d-2],e[d+2]=e[d-1],d+=3}for(let h=r?0:1;h<a;h++){const p=Math.floor(h/2)*Math.sign(.5-h%2),f=p*l,m=(p+s)%s,L=Math.sin(f),v=Math.cos(f);e[d+0]=n?n[m*2]:v*o,e[d+1]=n?n[m*2+1]:L*o,e[d+2]=i/2,g[d+2]=1,d+=3}if(r){let h=0;for(let p=0;p<s;p++)u[h++]=p*2+0,u[h++]=p*2+2,u[h++]=p*2+0,u[h++]=p*2+1,u[h++]=p*2+1,u[h++]=p*2+3}return{indices:u,attributes:{POSITION:{size:3,value:e},NORMAL:{size:3,value:g}}}}const N=`layout(std140) uniform columnUniforms {
  float radius;
  float angle;
  vec2 offset;
  bool extruded;
  bool stroked;
  bool isStroke;
  float coverage;
  float elevationScale;
  float edgeDistance;
  float widthScale;
  float widthMinPixels;
  float widthMaxPixels;
  highp int radiusUnits;
  highp int widthUnits;
} column;
`,bt={name:"column",vs:N,fs:N,uniformTypes:{radius:"f32",angle:"f32",offset:"vec2<f32>",extruded:"f32",stroked:"f32",isStroke:"f32",coverage:"f32",elevationScale:"f32",edgeDistance:"f32",widthScale:"f32",widthMinPixels:"f32",widthMaxPixels:"f32",radiusUnits:"i32",widthUnits:"i32"}},Mt=`#version 300 es
#define SHADER_NAME column-layer-vertex-shader
in vec3 positions;
in vec3 normals;
in vec3 instancePositions;
in float instanceElevations;
in vec3 instancePositions64Low;
in vec4 instanceFillColors;
in vec4 instanceLineColors;
in float instanceStrokeWidths;
in vec3 instancePickingColors;
out vec4 vColor;
#ifdef FLAT_SHADING
out vec3 cameraPosition;
out vec4 position_commonspace;
#endif
void main(void) {
geometry.worldPosition = instancePositions;
vec4 color = column.isStroke ? instanceLineColors : instanceFillColors;
mat2 rotationMatrix = mat2(cos(column.angle), sin(column.angle), -sin(column.angle), cos(column.angle));
float elevation = 0.0;
float strokeOffsetRatio = 1.0;
if (column.extruded) {
elevation = instanceElevations * (positions.z + 1.0) / 2.0 * column.elevationScale;
} else if (column.stroked) {
float widthPixels = clamp(
project_size_to_pixel(instanceStrokeWidths * column.widthScale, column.widthUnits),
column.widthMinPixels, column.widthMaxPixels) / 2.0;
float halfOffset = project_pixel_size(widthPixels) / project_size(column.edgeDistance * column.coverage * column.radius);
if (column.isStroke) {
strokeOffsetRatio -= sign(positions.z) * halfOffset;
} else {
strokeOffsetRatio -= halfOffset;
}
}
float shouldRender = float(color.a > 0.0 && instanceElevations >= 0.0);
float dotRadius = column.radius * column.coverage * shouldRender;
geometry.pickingColor = instancePickingColors;
vec3 centroidPosition = vec3(instancePositions.xy, instancePositions.z + elevation);
vec3 centroidPosition64Low = instancePositions64Low;
vec2 offset = (rotationMatrix * positions.xy * strokeOffsetRatio + column.offset) * dotRadius;
if (column.radiusUnits == UNIT_METERS) {
offset = project_size(offset);
} else if (column.radiusUnits == UNIT_PIXELS) {
offset = project_pixel_size(offset);
}
vec3 pos = vec3(offset, 0.);
DECKGL_FILTER_SIZE(pos, geometry);
gl_Position = project_position_to_clipspace(centroidPosition, centroidPosition64Low, pos, geometry.position);
geometry.normal = project_normal(vec3(rotationMatrix * normals.xy, normals.z));
DECKGL_FILTER_GL_POSITION(gl_Position, geometry);
if (column.extruded && !column.isStroke) {
#ifdef FLAT_SHADING
cameraPosition = project.cameraPosition;
position_commonspace = geometry.position;
vColor = vec4(color.rgb, color.a * layer.opacity);
#else
vec3 lightColor = lighting_getLightColor(color.rgb, project.cameraPosition, geometry.position.xyz, geometry.normal);
vColor = vec4(lightColor, color.a * layer.opacity);
#endif
} else {
vColor = vec4(color.rgb, color.a * layer.opacity);
}
DECKGL_FILTER_COLOR(vColor, geometry);
}
`,Rt=`#version 300 es
#define SHADER_NAME column-layer-fragment-shader
precision highp float;
out vec4 fragColor;
in vec4 vColor;
#ifdef FLAT_SHADING
in vec3 cameraPosition;
in vec4 position_commonspace;
#endif
void main(void) {
fragColor = vColor;
geometry.uv = vec2(0.);
#ifdef FLAT_SHADING
if (column.extruded && !column.isStroke && !bool(picking.isActive)) {
vec3 normal = normalize(cross(dFdx(position_commonspace.xyz), dFdy(position_commonspace.xyz)));
fragColor.rgb = lighting_getLightColor(vColor.rgb, cameraPosition, position_commonspace.xyz, normal);
}
#endif
DECKGL_FILTER_COLOR(fragColor, geometry);
}
`,R=[0,0,0,255],At={diskResolution:{type:"number",min:4,value:20},vertices:null,radius:{type:"number",min:0,value:1e3},angle:{type:"number",value:0},offset:{type:"array",value:[0,0]},coverage:{type:"number",min:0,max:1,value:1},elevationScale:{type:"number",min:0,value:1},radiusUnits:"meters",lineWidthUnits:"meters",lineWidthScale:1,lineWidthMinPixels:0,lineWidthMaxPixels:Number.MAX_SAFE_INTEGER,extruded:!0,wireframe:!1,filled:!0,stroked:!1,flatShading:!1,getPosition:{type:"accessor",value:t=>t.position},getFillColor:{type:"accessor",value:R},getLineColor:{type:"accessor",value:R},getLineWidth:{type:"accessor",value:1},getElevation:{type:"accessor",value:1e3},material:!0,getColor:{deprecatedFor:["getFillColor","getLineColor"]}};class y extends j{getShaders(){const o={},{flatShading:i}=this.props;return i&&(o.FLAT_SHADING=1),super.getShaders({vs:Mt,fs:Rt,defines:o,modules:[H,i?Y:K,W,bt]})}initializeState(){this.getAttributeManager().addInstanced({instancePositions:{size:3,type:"float64",fp64:this.use64bitPositions(),transition:!0,accessor:"getPosition"},instanceElevations:{size:1,transition:!0,accessor:"getElevation"},instanceFillColors:{size:this.props.colorFormat.length,type:"unorm8",transition:!0,accessor:"getFillColor",defaultValue:R},instanceLineColors:{size:this.props.colorFormat.length,type:"unorm8",transition:!0,accessor:"getLineColor",defaultValue:R},instanceStrokeWidths:{size:1,accessor:"getLineWidth",transition:!0}})}updateState(o){super.updateState(o);const{props:i,oldProps:s,changeFlags:n}=o,r=n.extensionsChanged||i.flatShading!==s.flatShading;r&&(this.state.models?.forEach(c=>c.destroy()),this.setState(this._getModels()),this.getAttributeManager().invalidateAll());const a=this.getNumInstances();this.state.fillModel.setInstanceCount(a),this.state.wireframeModel.setInstanceCount(a),(r||i.diskResolution!==s.diskResolution||i.vertices!==s.vertices||(i.extruded||i.stroked)!==(s.extruded||s.stroked))&&this._updateGeometry(i)}getGeometry(o,i,s){const n=new wt({radius:1,height:s?2:0,vertices:i,nradial:o});let r=0;if(i)for(let a=0;a<o;a++){const c=i[a],l=Math.sqrt(c[0]*c[0]+c[1]*c[1]);r+=l/o}else r=1;return this.setState({edgeDistance:Math.cos(Math.PI/o)*r}),n}_getModels(){const o=this.getShaders(),i=this.getAttributeManager().getBufferLayouts(),s=new D(this.context.device,{...o,id:`${this.props.id}-fill`,bufferLayout:i,isInstanced:!0}),n=new D(this.context.device,{...o,id:`${this.props.id}-wireframe`,bufferLayout:i,isInstanced:!0});return{fillModel:s,wireframeModel:n,models:[n,s]}}_updateGeometry({diskResolution:o,vertices:i,extruded:s,stroked:n}){const r=this.getGeometry(o,i,s||n);this.setState({fillVertexCount:r.attributes.POSITION.value.length/3});const a=this.state.fillModel,c=this.state.wireframeModel;a.setGeometry(r),a.setTopology("triangle-strip"),a.setIndexBuffer(null),c.setGeometry(r),c.setTopology("line-list")}draw({uniforms:o}){const{lineWidthUnits:i,lineWidthScale:s,lineWidthMinPixels:n,lineWidthMaxPixels:r,radiusUnits:a,elevationScale:c,extruded:l,filled:u,stroked:e,wireframe:g,offset:d,coverage:h,radius:p,angle:f}=this.props,m=this.state.fillModel,L=this.state.wireframeModel,{fillVertexCount:v,edgeDistance:A}=this.state,E={radius:p,angle:f/180*Math.PI,offset:d,extruded:l,stroked:e,coverage:h,elevationScale:c,edgeDistance:A,radiusUnits:I[a],widthUnits:I[i],widthScale:s,widthMinPixels:n,widthMaxPixels:r};l&&g&&(L.shaderInputs.setProps({column:{...E,isStroke:!0}}),L.draw(this.context.renderPass)),u&&(m.setVertexCount(v),m.shaderInputs.setProps({column:{...E,isStroke:!1}}),m.draw(this.context.renderPass)),!l&&e&&(m.setVertexCount(v*2/3),m.shaderInputs.setProps({column:{...E,isStroke:!0}}),m.draw(this.context.renderPass))}}y.layerName="ColumnLayer";y.defaultProps=At;const w=[[26,10,58],[74,29,138],[201,59,110],[244,160,75],[253,230,138]],Et=[244,160,75],S=[253,230,138],Tt={version:8,sources:{basemap:{type:"raster",tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"],tileSize:256,attribution:'Esri, HERE, Garmin, © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'},"basemap-labels":{type:"raster",tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"],tileSize:256}},layers:[{id:"bg",type:"background",paint:{"background-color":"#06070d"}},{id:"basemap",type:"raster",source:"basemap",paint:{"raster-opacity":.85}}]};function Gt({data:t,onAirportClick:o,height:i,mode:s="volume"}){const n=C.useRef(null),r=C.useRef(null),a=C.useRef(null),c=C.useRef(o),l=C.useRef(null),[u,e]=C.useState(null),[g,d]=C.useState(3.4);c.current=o,l.current=e,C.useEffect(()=>{if(!n.current||r.current)return;const f=new T.Map({container:n.current,style:Tt,center:[-50.5,-14.5],zoom:3.4,pitch:38,bearing:0,attributionControl:!1,preserveDrawingBuffer:!0});f.addControl(new T.AttributionControl({compact:!0}),"bottom-right"),f.addControl(new T.NavigationControl({visualizePitch:!0}),"top-right"),f.on("zoom",()=>d(f.getZoom())),f.on("load",()=>{f.addLayer({id:"basemap-labels",type:"raster",source:"basemap-labels",paint:{"raster-opacity":.55}})});const m=new it({interleaved:!1,layers:[],glOptions:{preserveDrawingBuffer:!0}});return f.addControl(m),r.current=f,a.current=m,U.register("chart-hero",f),()=>{U.unregister("chart-hero"),f.remove(),r.current=null,a.current=null}},[]),C.useEffect(()=>{!a.current||!t||a.current.setProps({layers:It(t,s,g,c.current,l.current)})},[t,s,g]);const h=C.useMemo(()=>{switch(s){case"volume":return{title:"Passageiros por aeroporto",sub:"Altura da coluna representa passageiros"};case"calor":return{title:"Concentração de passageiros",sub:"Áreas claras concentram mais passageiros"};case"rotas":return{title:"Rotas domésticas",sub:"Linhas destacam o aeroporto escolhido"}}},[s]),p=C.useMemo(()=>{const f=(t?.airports??[]).map(v=>v.pax).filter(v=>v>0).sort((v,A)=>v-A);if(!f.length)return null;const m=v=>v>=1e6?`${(v/1e6).toFixed(1).replace(".",",")}mi`:`${Math.round(v/1e3).toLocaleString("pt-BR")}mil`,L=f[f.length-1];return{min:m(f[0]),mid:m(L*.25),max:m(L)}},[t]);return _.jsxs("div",{id:"chart-hero",className:"flex-1 relative overflow-hidden rounded-md",style:{minHeight:i??320,background:"#06070d"},children:[_.jsx("div",{ref:n,className:"absolute inset-0"}),_.jsxs("div",{className:"absolute top-3 left-3 z-10 bg-black/70 backdrop-blur-md border border-white/15 rounded px-3 py-2 max-w-[260px] pointer-events-none",children:[_.jsx("div",{className:"text-white text-sm font-semibold leading-tight",children:h.title}),_.jsx("div",{className:"text-[10px] uppercase tracking-[0.14em] text-gray-400 mt-0.5",children:h.sub})]}),s!=="rotas"&&_.jsxs("div",{className:"absolute bottom-3 left-3 z-10 bg-black/70 backdrop-blur-md border border-white/15 rounded px-3 py-2 pointer-events-none",children:[_.jsx("div",{className:"text-[9px] uppercase tracking-[0.14em] text-gray-400 mb-1.5",children:"Passageiros no período"}),_.jsx("div",{className:"w-44 h-1.5 rounded",style:{background:"linear-gradient(to right, rgb(26,10,58), rgb(74,29,138), rgb(201,59,110), rgb(244,160,75), rgb(253,230,138))"}}),_.jsxs("div",{className:"flex justify-between text-[9px] font-mono text-gray-300 mt-1 w-44",children:[_.jsx("span",{children:p?.min??"0"}),_.jsx("span",{children:p?.mid??""}),_.jsx("span",{children:p?.max??""})]})]}),u&&_.jsx("div",{className:"chart-tooltip",style:{left:u.x,top:u.y,background:"rgba(6,7,13,0.92)",color:"#f4ece0",border:"1px solid rgba(255,255,255,0.15)"},dangerouslySetInnerHTML:{__html:u.html}})]})}function It(t,o,i,s,n){const r=[],a=Math.pow(2,3-Math.max(2,Math.min(i,9)));if(o==="volume"){const c=t.airports.reduce((g,d)=>Math.max(g,d.pax),1),l=8e3*Math.sqrt(a),u=35e4*a;r.push(new y({id:"volume",data:t.airports.filter(g=>!g.is_ref),diskResolution:24,radius:l,extruded:!0,pickable:!0,getPosition:g=>[g.lon,g.lat],getElevation:g=>Math.sqrt(g.pax/c)*u,getFillColor:g=>{const d=Math.sqrt(g.pax/c),h=Math.min(w.length-1,Math.floor(d*w.length));return w[h]},opacity:.92,material:{ambient:.55,diffuse:.6,shininess:32,specularColor:[255,220,180]},onHover:(g=>{if(g.object&&n&&g.x!=null){const d=(g.object.pax/1e6).toFixed(1).replace(".",",");n({x:g.x+14,y:g.y-8,html:`<b>${g.object.icao}</b> — ${g.object.nome}/${g.object.uf}<br>${d} milhões de passageiros`})}else n&&n(null)}),onClick:(g=>{g.object?.icao&&s?.(g.object.icao)})}));const e=t.airports.find(g=>g.is_ref);if(e){const g=Math.sqrt(e.pax/c)*u*1.15+u*.05;r.push(new y({id:"ref-pyramid",data:[e],diskResolution:24,radius:l*1.3,extruded:!0,pickable:!1,getPosition:d=>[d.lon,d.lat],getElevation:()=>g,getFillColor:S,material:{ambient:.75,diffuse:.5,shininess:60,specularColor:[255,240,200]}})),r.push(new y({id:"ref-halo",data:[e],diskResolution:32,radius:l*4,extruded:!1,pickable:!1,getPosition:d=>[d.lon,d.lat],getFillColor:[...S,55]}))}}if(o==="calor"){const c=new Map;for(const e of t.arcs)e.is_focus&&(c.set(e.origem,(c.get(e.origem)??0)+e.pax),c.set(e.destino,(c.get(e.destino)??0)+e.pax));const l=t.airports.filter(e=>c.has(e.icao)&&e.icao!==t.aeroporto).map(e=>({...e,pax:c.get(e.icao)}));r.push(new nt({id:`heat-${t.aeroporto}`,data:l,getPosition:e=>[e.lon,e.lat],getWeight:e=>e.pax,radiusPixels:55,intensity:1.6,threshold:.04,colorRange:w,opacity:.92}));const u=t.airports.find(e=>e.is_ref);u&&r.push(new y({id:`ref-dot-${t.aeroporto}`,data:[u],diskResolution:24,radius:9e3,extruded:!1,pickable:!1,getPosition:e=>[e.lon,e.lat],getFillColor:[...S,220]}))}if((o==="rotas"||o==="volume")&&t.arcs.length){const c=t.arcs.reduce((l,u)=>Math.max(l,u.pax),1);r.push(new z({id:`arcs-${o}`,data:t.arcs,getSourcePosition:l=>[l.lon_o,l.lat_o],getTargetPosition:l=>[l.lon_d,l.lat_d],getSourceColor:l=>l.is_focus?Et:[110,95,170],getTargetColor:l=>l.is_focus?S:[210,125,195],getWidth:l=>l.is_focus?Math.max(1,Math.sqrt(l.pax/c)*3.5+.8):Math.max(.25,Math.sqrt(l.pax/c)*1.2),getHeight:o==="volume"?.7:.4,opacity:o==="volume"?.55:.6,greatCircle:!0,pickable:!1}))}return r}export{Gt as default};
