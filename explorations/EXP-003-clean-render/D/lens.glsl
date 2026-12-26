#version 430
uniform sampler2D surface;
uniform float scale;
out vec4 frag;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(960,540)/scale;
 vec2 pos=uv*vec2(960,540);
 float blur=mix(.45,1.55,smoothstep(108.,181.,abs(pos.x-480.))*(1.-smoothstep(345.,458.,pos.y)));
 vec3 sharp=texture(surface,uv).rgb;
 vec3 soft=vec3(0);
 for(int i=0;i<12;i++){
  float angle=float(i)*2.4;
  vec2 off=vec2(cos(angle),sin(angle))*sqrt(float(i)+.6)*.51*blur/vec2(960,540);
  soft+=texture(surface,uv+off).rgb;
 }
 vec3 col=mix(soft/12.,sharp,.45);
 frag=vec4(col,1.);
}

